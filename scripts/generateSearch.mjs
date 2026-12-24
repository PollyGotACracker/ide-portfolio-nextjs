/**
 * Search와 Terminal의 grep에서 공통으로 사용할 검색 인덱스 생성
 * 1. Next.js 라우트와 프로젝트, 과목 데이터에서 공개 페이지 주소 수집
 * 2. 임시 서버에서 Puppeteer로 페이지를 열어 제목, 본문과 섹션별 이동 위치 추출
 * 3. 수집한 페이지에 누락이 없으면 환경별 검색 인덱스 교체
 */

import { createServer } from "node:http";
import { once } from "node:events";
import { readFile, readdir, rename, writeFile } from "node:fs/promises";
import { pathToFileURL } from "node:url";
import { join, resolve } from "node:path";
import dotenv from "dotenv";
import { createJiti } from "jiti";
import next from "next";
import { Configuration, PuppeteerCrawler } from "@crawlee/puppeteer";

// 앞의 파일에 없는 값은 다음 파일에서 사용. constants가 환경변수를 읽기 전에 실행
if (process.argv.includes("--dev")) {
  dotenv.config({ path: [".env.production", ".env.development", ".env"] });
}

// Node.js 20에서도 앱의 TypeScript 상수와 라우트별 검색 모듈을 그대로 불러오기 위해 jiti 사용
// tsconfigPaths로 tsconfig.json의 @/ 경로 별칭을 적용한다.
const jiti = createJiti(import.meta.url, { tsconfigPaths: true });
/** @type {typeof import("@/constants/dir")} */
const { DATA_DIR_DEV, DATA_DIR_PROD } = await jiti.import("@/constants/dir");
/** @type {typeof import("@/constants/path")} */
const { PATHS, PRIVATE_PATHS, searchPath } =
  await jiti.import("@/constants/path");
/** @type {typeof import("@/constants/string")} */
const { MESSAGES } = await jiti.import("@/constants/string");
/** @type {typeof import("@/utils/searchContent")} */
const { searchContent } = await jiti.import("@/utils/searchContent");

/** UTF-8로 저장한 JSON 파일을 읽어 파싱한 값을 반환한다. */
const readJson = async (file) => JSON.parse(await readFile(file, "utf8"));

/** 실행 환경에 맞는 공개 페이지와 동적 경로의 매개변수를 수집해 크롤링 대상을 구성한다. */
export async function pageRoutes(dev) {
  const files = new Set(
    (await readdir("app", { recursive: true })).map((file) =>
      file.replaceAll("\\", "/"),
    ),
  );

  // 빌드 전에도 실행할 수 있도록 개발 환경에서는 app의 페이지 파일로 매니페스트와 같은 형식의 목록을 구성한다.
  const entries = dev
    ? [...files]
        .filter((file) => /(^|\/)page\.[jt]sx?$/.test(file))
        .map((file) => {
          const key = "/" + file.replace(/\.[^.]+$/, "");
          return [
            key,
            "/" +
              key
                .split("/")
                .slice(1, -1)
                .filter((part) => !part.startsWith("("))
                .join("/"),
          ];
        })
    : Object.entries(await readJson(".next/app-path-routes-manifest.json"));

  const data = dev ? DATA_DIR_DEV : DATA_DIR_PROD;
  const routes = [];
  const params = new Map();

  for (const [key, route] of entries) {
    if (
      !key.endsWith("/page") ||
      key.includes("/@") ||
      key.includes("/(.)") ||
      excluded(route)
    )
      continue;

    routes.push(route);

    // 본문 링크만으로 찾을 수 없는 상세 페이지의 주소 매개변수는 같은 폴더의 search.ts에서 읽는다.
    const source = key.slice(1, -4) + "search.ts";
    if (!files.has(source)) continue;

    const searchParams = await jiti.import(resolve("app", source), {
      default: true,
    });
    if (typeof searchParams !== "function") {
      throw new TypeError(`Invalid search params: ${source}`);
    }

    params.set(
      route,
      await searchParams({
        readJson: (file) => readJson(join(...data, file)),
        listFiles: (dir) =>
          readdir(join(...data, dir)).catch((error) => {
            if (error.code === "ENOENT") return [];
            throw error;
          }),
      }),
    );
  }

  return discover(routes, params);
}

const excludedPaths = [
  PATHS.IMAGES,
  PATHS.FILES,
  ...Object.values(PRIVATE_PATHS),
];

/** 페이지 경로와 본문 링크에 동일한 검색 제외 기준을 적용한다. */
function excluded(path) {
  return (
    /^\/(?:_|api(?:\/|$))/.test(path) ||
    excludedPaths.some(
      (prefix) => path === prefix || path.startsWith(prefix + "/"),
    )
  );
}

/**
 * 고정 경로와 동적 경로의 매개변수로 크롤링 대상을 구성한다.
 * - urls: 크롤링할 주소 집합
 * - addLink: 본문에서 발견한 동적 페이지 주소를 추가하는 함수
 * - validate: 수집한 페이지와 크롤링 대상을 대조하는 함수
 */
export function discover(routes, params = new Map()) {
  const patterns = [];
  const urls = new Set();
  const linked = new Set();

  for (const route of routes) {
    if (excluded(route)) continue;
    if (!route.includes("[")) {
      urls.add(route);
      continue;
    }
    if (params.has(route)) {
      const prefix = route.slice(0, route.lastIndexOf("/") + 1);
      for (const value of params.get(route)) urls.add(prefix + value);
    }

    // 같은 주소에 여러 패턴이 일치하면 앞쪽 경로부터 고정, 단일, 필수 catch-all, 선택 catch-all 순으로 비교한다.
    const parts = route
      .split("/")
      .slice(1)
      .map((part) => {
        if (part.startsWith("[[...")) return [3, "(?:/.*)?"];
        if (part.startsWith("[...")) return [2, "/.+"];
        if (part.startsWith("[")) return [1, "/[^/]+"];
        return [0, "/" + part.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")];
      });
    const priority = parts.map(([rank]) => rank).join("");
    const regex = new RegExp(
      "^" + parts.map(([, part]) => part).join("") + "$",
    );
    patterns.push({ route, regex, priority });
  }

  patterns.sort((a, b) => a.priority.localeCompare(b.priority));

  /** 새로 추가한 내부 링크의 절대 URL을 반환하고, 중복되거나 대상이 아닌 링크는 건너뛴다. */
  function addLink(link, origin) {
    const url = new URL(link, origin);
    if (url.origin !== origin || url.username || url.password) return;

    const path = url.pathname.replace(/\/$/, "") || "/";
    if (excluded(path) || /\.[a-z0-9]+$/i.test(path) || urls.has(path)) return;

    const match = patterns.find(({ regex }) => regex.test(path));
    if (!match || params.has(match.route)) return;

    urls.add(path);
    linked.add(match.route);
    return origin + path;
  }

  /** 수집 결과가 비었거나 누락된 페이지가 있으면 오류를 발생시킨다. */
  function validate(pages) {
    const missing = [...urls].filter((href) => !pages.has(href));
    for (const { route } of patterns) {
      if (!params.has(route) && !linked.has(route)) missing.push(route);
    }
    if (!pages.size || missing.length) {
      throw new Error("Missing search pages: " + missing.join(", "));
    }
  }

  return { urls, addLink, validate };
}

/** 첫 제목의 섹션을 보존하고 나머지 행을 본문 검색 대상으로 반환한다. */
export function extract(href, rows, title = "") {
  if (
    !rows.length ||
    rows.some(
      ({ line }) =>
        line === MESSAGES.PAGE_ERROR || line === MESSAGES.PAGE_NOT_FOUND,
    )
  ) {
    throw new Error("Invalid search content: " + href);
  }

  const heading = rows.find((row) => row.heading);
  const body = rows.filter((row) => row !== heading);

  return {
    href,
    title: heading?.line || title || href,
    titleSection: heading?.section ?? "",
    lines: body.map(({ line }) => line),
    sections: body.map(({ section }) => section),
  };
}

/** 공개 페이지와 본문의 내부 링크를 탐색하고 수집 누락을 검사한 뒤 검색 인덱스를 반환한다. */
export async function crawl(origin, routes) {
  const pages = new Map();
  const crawler = new PuppeteerCrawler(
    {
      maxConcurrency: 3,
      maxRequestRetries: 1,
      useSessionPool: false,
      preNavigationHooks: [
        async (_, options) => {
          options.waitUntil = "domcontentloaded";
        },
      ],
      /** 페이지 한 건의 검색 내용을 추출하고 새로 발견한 내부 링크를 요청 목록에 추가한다. */
      async requestHandler({ page, request, response, addRequests }) {
        const href = request.url.slice(origin.length);
        // 리디렉션된 페이지의 본문이 원래 요청한 주소에 등록되지 않도록 최종 주소를 대조한다.
        if (!response?.ok() || page.url() !== request.url) {
          throw new Error(`Invalid response: ${href} (${response?.status()})`);
        }
        const { rows } = await page.$eval("main", searchContent);
        const entry = extract(href, rows, await page.title());
        const hrefs = await page.$$eval("main a[href]", (anchors) =>
          anchors.map((link) => /** @type {HTMLAnchorElement} */ (link).href),
        );
        const links = hrefs
          .map((link) => routes.addLink(link, origin))
          .filter(Boolean);
        if (links.length) await addRequests(links);
        pages.set(href, entry);
      },
    },
    new Configuration({ persistStorage: false, purgeOnStart: false }),
  );

  await crawler.run([...routes.urls].map((href) => origin + href));
  routes.validate(pages);
  // 병렬 요청의 완료 순서가 달라져도 인덱스의 페이지 순서는 일정하게 유지한다.
  return [...routes.urls].sort().map((href) => pages.get(href));
}

/** 수집과 누락 검사가 모두 성공한 경우에만 기존 검색 인덱스를 교체한다. */
export async function writeIndex(origin, routes, file) {
  const entries = await crawl(origin, routes);
  // 저장 중 오류가 발생해도 기존 인덱스를 유지하도록 임시 파일에 먼저 기록한다.
  const temp = file + "." + process.pid + ".tmp";
  await writeFile(temp, JSON.stringify(entries));
  await rename(temp, file);
  console.log(`Indexed ${entries.length} pages in ${file}`);
}

/** 임시 Next.js 서버에서 공개 페이지를 수집해 개발용 또는 운영용 검색 인덱스 파일을 생성한다. */
async function generate(dev) {
  Object.assign(process.env, { NODE_ENV: dev ? "development" : "production" });
  const routes = await pageRoutes(dev);
  const app = next({ dev, webpack: dev });
  const server = createServer(app.getRequestHandler());

  try {
    await app.prepare();
    // 실행 중인 다른 서버와 충돌하지 않도록 운영체제가 빈 포트를 선택하게 한다.
    server.listen(0, "127.0.0.1");
    await once(server, "listening");
    const address = server.address();
    if (!address || typeof address === "string")
      throw new Error("Missing search server port");
    await writeIndex(
      "http://127.0.0.1:" + address.port,
      routes,
      "public" + searchPath(dev),
    );
  } finally {
    server.close();
    await app.close();
  }
}

if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(process.argv[1]).href
) {
  // Next dev 서버가 uncaughtException 핸들러와 열린 핸들을 남기므로 성공과 실패 모두 직접 종료한다.
  const dev = process.argv.includes("--dev");
  let code = 0;
  try {
    await generate(dev);
  } catch (error) {
    console.error(error);
    code = 1;
  }
  process.exit(code);
}

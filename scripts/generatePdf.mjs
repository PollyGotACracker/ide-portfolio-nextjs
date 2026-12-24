/**
 * 1. 컴포넌트 코드를 HTML로 변환 후 직렬화, 서버 라우터에서 전달 => Image 컴포넌트 이슈 발생
 * 2. 배포 환경에서 chromium 서버 별도 실행 후 링크 화면 렌더링, 서버 라우터에서 전달 => 다운로드 속도 저하(15초 이상)
 * => 프로젝트 빌드 후 서버를 실행하고 pdf 파일 생성 후 배포
 */

// 운영은 빌드 결과물(next start), --dev는 개발 서버(next dev)를 기반으로 실행
import fs from "fs";
import path from "path";
import { spawn, execSync } from "child_process";
import puppeteer from "puppeteer";
import dotenv from "dotenv";
import { createJiti } from "jiti";

const isDev = process.argv.includes("--dev");
// 앞의 파일에 없는 값은 다음 파일에서 사용. 아래에서 실행하는 서버에도 전달
dotenv.config({
  path: [
    ".env.local",
    isDev ? ".env.development" : ".env.production",
    ".env",
  ],
});

const BASE_URL = "http://localhost";
const PORT = "3333";

// 포트를 점유하고 있는 서버 강제 종료
// pdf 파일이 최신 상태로 생성되지 않는 상황 방지
try {
  if (process.platform === "win32") {
    const result = execSync(`netstat -ano | findstr :${PORT}`, {
      stdio: "pipe",
    }).toString();
    const pids = [
      ...new Set(
        result
          .trim()
          .split("\n")
          .map((l) => l.trim().split(/\s+/).at(-1))
          .filter((p) => /^\d+$/.test(p)),
      ),
    ];
    pids.forEach((pid) => {
      try {
        execSync(`taskkill /F /PID ${pid}`, { stdio: "pipe" });
      } catch {}
    });
  } else {
    execSync(`lsof -ti:${PORT} | xargs kill -9`, { stdio: "pipe" });
  }
} catch {}

// scripts/dev.mjs에서 실행하면 이미 실행 중인 개발 서버를 사용
const { DEV_SERVER_URL } = process.env;
const URL = DEV_SERVER_URL ?? `${BASE_URL}:${PORT}`;
const STATIC_PATH_TARGET = "public";
const STATIC_PATH_FONT = "public/fonts/NanumGothic-Regular.ttf";

const jiti = createJiti(import.meta.url, { tsconfigPaths: true });
/** @type {typeof import("@/constants/path")} */
const { portfolioPdfPath } = await jiti.import("@/constants/path");
const pages = [{ pagePath: "/portfolio", filePath: portfolioPdfPath(isDev) }];

// 저장할 경로가 없으면 생성
const dir = path.join(process.cwd(), STATIC_PATH_TARGET, "files");
if (!fs.existsSync(dir)) {
  fs.mkdirSync(dir, { recursive: true });
}

// 서버 준비 및 대기(30초)
const serverCommand = isDev ? ["dev", "--webpack"] : ["start"];
const server = DEV_SERVER_URL
  ? null
  : spawn(
      process.execPath,
      ["node_modules/next/dist/bin/next", ...serverCommand, "-p", PORT],
      { stdio: "inherit" },
    );
// 오류로 중단되어도 서버 종료
process.on("exit", () => server?.kill());
for (let i = 0; i < 30; i++) {
  try {
    await fetch(URL);
    break;
  } catch {
    await new Promise((r) => setTimeout(r, 1000));
  }
}

// 브라우저 실행 및 URL 화면 렌더링
const browser = await puppeteer.launch({
  headless: true,
  args: ["--no-sandbox", "--font-render-hinting=none"],
});

for (const { pagePath, filePath } of pages) {
  const page = await browser.newPage();

  // 페이지 진입을 위한 헤더 설정
  await page.setExtraHTTPHeaders({
    "x-build-id": process.env.BUILD_BYPASS_TOKEN,
  });
  // React hydration 이슈 방지
  await page.setJavaScriptEnabled(false);
  const response = await page.goto(URL + pagePath, {
    waitUntil: "networkidle2",
    timeout: 120_000,
  });
  console.log("PDF Status:", response.status());
  // 오류 화면이 PDF로 저장되는 상황 방지
  if (!response.ok()) throw new Error(`Invalid response: ${pagePath}`);

  // 인쇄 스타일(@media print) 적용
  await page.emulateMediaType("print");

  // light 테마 강제 적용
  await page.emulateMediaFeatures([
    { name: "prefers-color-scheme", value: "light" },
  ]);
  await page.evaluate(() => {
    document.documentElement.dataset.theme = "light";
  });

  // ttf 폰트를 사용하여 한국어 적용
  const fontBuffer = fs.readFileSync(
    path.join(process.cwd(), STATIC_PATH_FONT),
  );
  const fontBase64 = fontBuffer.toString("base64");
  await page.addStyleTag({
    content: `
    @font-face {
      font-family: 'NanumGothic';
      src: url(data:font/truetype;base64,${fontBase64}) format('truetype');
    }
    * { font-family: 'NanumGothic' !important; }
    .codicon { font-family: codicon !important; }
  `,
  });
  await page.evaluate(() => document.fonts.ready);

  // pdf문서에서 정상적으로 열리지 않는 링크 처리
  await page.evaluate((prodUrl) => {
    document.querySelectorAll("a[href]").forEach((anchor) => {
      const href = anchor.getAttribute("href") ?? "";

      // mailto 제거
      if (/^mailto:/i.test(href.trim())) {
        anchor.removeAttribute("href");
      }
      // 이미지 링크에 사이트 주소 추가
      if (anchor.querySelector("img")) {
        anchor.setAttribute("href", `${prodUrl}${href}`);
      }
    });
  }, process.env.NEXT_PUBLIC_PROD_URL);

  await page.pdf({
    path: STATIC_PATH_TARGET + filePath,
    format: "A4",
    printBackground: true,
    margin: { top: "10mm", bottom: "10mm", left: "10mm", right: "10mm" },
  });
  await page.close();
}

await browser.close();
console.log("PDF generated!");
process.exit(0);

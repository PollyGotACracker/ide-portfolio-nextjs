/**
 * Search 패널과 Terminal의 grep에서 사용하는 검색 기능
 * 1. 검색 인덱스를 불러와 검색 조건과 일치하는 페이지와 행 검색
 * 2. grep 옵션 해석
 * 3. 본문 강조와 결과 이동에 사용할 현재 검색 조건 관리
 */

import { PATHS, searchPath, TOY_QUERY } from "@/constants/path";

/** 검색 인덱스의 페이지 한 건. sections의 각 값은 같은 순서의 lines 행이 속한 섹션 id이다. */
type Page = {
  href: string;
  title: string;
  titleSection?: string;
  lines: string[];
  sections?: string[];
};

/** Search 패널과 Terminal의 grep이 함께 사용하는 검색 조건 */
export type SearchOptions = {
  query: string;
  caseSensitive?: boolean;
  wholeWord?: boolean;
  regex?: boolean;
};

// 검색할 때마다 인덱스를 다시 요청하지 않도록 첫 요청의 Promise를 재사용한다.
let pending: Promise<Page[]> | undefined;

/** 실행 환경에 맞는 검색 인덱스를 불러와 형식을 검사한다. 실패하면 다음 검색에서 다시 요청한다. */
function loadPages(): Promise<Page[]> {
  const file = searchPath(process.env.NODE_ENV === "development");
  return (pending ??= fetch(file)
    .then(async (response) => {
      if (!response.ok) throw new Error(String(response.status));
      const pages: Page[] = await response.json().catch((cause) => {
        throw new Error("Invalid search index", { cause });
      });
      if (
        !Array.isArray(pages) ||
        !pages.length ||
        !pages.every(
          ({ href, title, titleSection, lines, sections }) =>
            (titleSection === undefined || typeof titleSection === "string") &&
            typeof href === "string" &&
            // 결과 링크가 외부 사이트로 연결되지 않도록 //로 시작하는 주소를 제외한다.
            /^\/(?![\/\\])/.test(href) &&
            typeof title === "string" &&
            Array.isArray(lines) &&
            lines.every((line: unknown) => typeof line === "string") &&
            (sections === undefined ||
              (Array.isArray(sections) &&
                sections.length === lines.length &&
                sections.every((id: unknown) => typeof id === "string"))),
        )
      )
        throw new Error("Invalid search index");
      return pages;
    })
    .catch((error) => {
      pending = undefined;
      throw error;
    }));
}

// \b는 한글을 단어 문자로 인식하지 않으므로 유니코드 문자와 숫자로 단어 경계를 판별한다.
const WORD = String.raw`[\p{L}\p{N}_]`;

/** 검색 조건을 정규표현식으로 변환한다. 잘못된 정규표현식이면 SyntaxError를 던진다. */
export function createPattern({
  query,
  caseSensitive,
  wholeWord,
  regex,
}: SearchOptions) {
  const text = query.trim();
  const source = regex ? text : text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const body = wholeWord ? `(?<!${WORD})(?:${source})(?!${WORD})` : source;
  return new RegExp(body, caseSensitive ? "gu" : "giu");
}

/** grep 인자에서 -i, -w, -E, -F(결합형 포함)를 해석한다. 알 수 없는 옵션은 error로 반환한다. */
export function parseGrepArgs(
  args: string,
): { options: SearchOptions } | { error: string } {
  const options: SearchOptions = { query: "", caseSensitive: true };
  let rest = args.trimStart();
  for (
    let flags = rest.match(/^-(\w+)(?:\s+|$)/);
    flags;
    flags = rest.match(/^-(\w+)(?:\s+|$)/)
  ) {
    for (const flag of flags[1]) {
      if (flag === "i") options.caseSensitive = false;
      else if (flag === "w") options.wholeWord = true;
      else if (flag === "E") options.regex = true;
      else if (flag === "F") options.regex = false;
      else return { error: `grep: invalid option -- '${flag}'` };
    }
    rest = rest.slice(flags[0].length);
  }
  options.query = rest.trim().replace(/^(["'])([^]*)\1$/, "$2");
  return { options };
}

// 검색 조건을 Search 패널, Terminal과 본문 강조가 공유하도록 컴포넌트 외부에 저장한다.
type Listener = () => void;
let current: SearchOptions | null = null;
// 결과를 선택한 뒤 첫 일치 위치로 스크롤할 페이지 주소
let destination: string | undefined;
const listeners = new Set<Listener>();

/** 본문에 강조할 검색 조건을 변경하고 구독자에게 알린다. 검색어가 비어 있으면 강조를 해제한다. */
export function setSearchOptions(
  options: SearchOptions | null,
  target?: string,
) {
  current = options?.query.trim() ? { ...options } : null;
  destination = target;
  listeners.forEach((listener) => listener());
}

/** 선택한 결과의 검색 조건을 적용한다. 섹션 id가 없는 주소는 이동 후 첫 일치 위치로 스크롤하도록 예약한다. */
export function selectSearchResult(options: SearchOptions, url: string) {
  if (!url.includes("#")) return setSearchOptions(options, url);
  setSearchOptions(options);
  // 현재 주소와 같은 결과를 다시 선택해도 섹션 위치로 이동한다.
  if (url === location.pathname + location.search + location.hash) {
    document.getElementById(location.hash.slice(1))?.scrollIntoView();
  }
}

/** 예약된 스크롤의 대상 주소이면 예약을 해제하고 true를 반환한다. 본문이 바뀌어도 스크롤은 한 번만 실행된다. */
export function consumeSearchNavigation(url: string) {
  if (destination !== url) return false;
  destination = undefined;
  return true;
}

/** 현재 본문에 강조하는 검색 조건을 반환한다. */
export const getSearchOptions = () => current;

/** 검색 조건의 변경을 구독하고 구독 해제 함수를 반환한다. */
export function subscribeSearchOptions(listener: Listener) {
  listeners.add(listener);
  return () => void listeners.delete(listener);
}

/**
 * 모든 페이지의 제목과 본문에서 일치하는 행을 찾아 페이지별로 반환한다.
 * groupModals를 지정하면 모달로 열리는 토이 프로젝트의 결과를 홈 결과에 합친다.
 */
export async function search(
  options: SearchOptions,
  { groupModals = false } = {},
) {
  if (!options.query.trim()) return [];
  const pattern = createPattern(options);
  const pages = await loadPages();
  const results = pages.map(
    ({ href, title, titleSection, lines, sections }) => {
      let count = 0;
      const matches = [title, ...lines].flatMap((text, i) => {
        const ranges = Array.from(text.matchAll(pattern), (match) => ({
          start: match.index,
          end: match.index + match[0].length,
        })).filter(({ start, end }) => end > start);
        count += ranges.length;
        const section = i ? sections?.[i - 1] : titleSection;
        return ranges.length
          ? [{ text, ranges, url: section ? `${href}#${section}` : href }]
          : [];
      });
      return { href, title, count, matches };
    },
  );
  const home = groupModals && results.find(({ href }) => href === PATHS.HOME);
  if (home) {
    for (const result of results) {
      if (
        !result.href.startsWith(PATHS.PROJECTS + "/") ||
        !result.href.endsWith(TOY_QUERY)
      )
        continue;
      home.matches.push(...result.matches);
      home.count += result.count;
      result.count = 0;
    }
  }
  return results.filter(({ count }) => count > 0);
}

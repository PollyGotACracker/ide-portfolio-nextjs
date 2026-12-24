import type { Headings, Separator } from "@/constants/label";

export function getFirstPath(pathname: string) {
  return pathname.match(/^\/[^/]*/)?.[0] ?? "";
}

export function getLastPathId(pathname: string) {
  const segments = pathname.split("/");
  return segments.slice(2).join("/");
}

/** 화면에 표시할 주소. 형식이 잘못되어 디코딩할 수 없는 주소는 그대로 반환 */
export function getDisplayPath(pathname: string) {
  try {
    return decodeURIComponent(pathname);
  } catch {
    return pathname;
  }
}

export function getPathHref(path: string, separator: Separator, id: string) {
  return `${path}${separator}${id}`;
}

export function getMapItemFromHeading(
  path: string,
  headings: Headings,
): [string, string][] {
  return Object.values(headings).flatMap(({ id, label, separator }) => {
    const href = getPathHref(path, separator, id);
    return [label, id].map((name): [string, string] => [name, href]);
  });
}

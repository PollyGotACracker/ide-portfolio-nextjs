import fs from "fs/promises";
import getDir from "./getDir";
import type { TitledLinkType } from "@/types/Data";

export async function readJson<T>(...paths: string[]): Promise<T> {
  const jsonPath = getDir(...paths);
  const data = await fs.readFile(jsonPath, "utf-8");
  return JSON.parse(data);
}

/** url 페이지의 제목. 읽지 못할 경우 undefined이며 화면에는 url이 링크 텍스트로 표시 */
async function readTitle(url: string): Promise<string | undefined> {
  if (!/^https?:\/\//.test(url)) return;
  try {
    const res = await fetch(url, {
      cache: "force-cache",
      signal: AbortSignal.timeout(5000),
    });
    if (!res.ok) return;
    const html = await res.text();
    const og = html
      .match(/<meta[^>]+(?:property|name)=["']og:title["'][^>]*>/i)?.[0]
      .match(/content=["']([^"']*)["']/i)?.[1];
    const title = og || html.match(/<title[^>]*>([^<]*)<\/title>/i)?.[1];
    return title?.trim() || undefined;
  } catch {}
}

/** links의 url 페이지 제목을 title로 채워 반환 */
export async function readLinked<T extends { links?: TitledLinkType[] }>(
  ...paths: string[]
): Promise<T[]> {
  const data = await readJson<T[]>(...paths);
  return Promise.all(
    data.map(async (item) => ({
      ...item,
      links: await Promise.all(
        (item.links ?? []).map(async (l) => ({
          ...l,
          title: l.label ?? (await readTitle(l.url)),
        })),
      ),
    })),
  );
}

export async function readMd(...paths: string[]): Promise<string> {
  const jsonPath = getDir(...paths);
  const data = await fs.readFile(jsonPath, "utf-8");
  return data;
}

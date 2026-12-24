import { PATHS } from "@/constants/path";
import { API_ERRORS } from "@/constants/error";
import { BlogPost } from "@/types/Blog";

const REVALIDATE_SECONDS = 600;
const TIMEOUT_MS = 5000;
const SITEMAP_ENTRY = /<loc>([^<]+)<\/loc>\s*<lastmod>([^<]+)<\/lastmod>/g;

async function fetchBlogFile(path: string) {
  const res = await fetch(new URL(path, PATHS.EXTERNAL_BLOG), {
    next: { revalidate: REVALIDATE_SECONDS, tags: ["blog"] },
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  if (!res.ok) throw new Error(API_ERRORS.UNKNOWN);
  return res;
}

// 홈과 폴더 페이지의 주소는 "/"로 끝남
const isPost = (slug: string) => !/^tags\/|(^|\/)$/.test(slug);

// RSS는 날짜가 없는 폴더 페이지가 항상 최신 글로 정렬되므로 사이트맵과 콘텐츠 색인을 사용
export async function getRecentPosts(limit: number): Promise<BlogPost[]> {
  const [sitemap, contentIndex] = await Promise.all([
    fetchBlogFile("/sitemap.xml").then((res) => res.text()),
    fetchBlogFile("/static/contentIndex.json").then(
      (res) => res.json() as Promise<Record<string, { title: string }>>,
    ),
  ]);

  return [...sitemap.matchAll(SITEMAP_ENTRY)]
    .map(([, link, date]) => ({
      link,
      date,
      slug: decodeURI(new URL(link).pathname).slice(1),
    }))
    .filter(({ slug }) => isPost(slug))
    .sort((a, b) => Date.parse(b.date) - Date.parse(a.date))
    .slice(0, limit)
    .map(({ link, date, slug }) => ({
      link,
      date: date.slice(0, "YYYY-MM-DD".length),
      title: contentIndex[slug]?.title ?? slug,
    }));
}

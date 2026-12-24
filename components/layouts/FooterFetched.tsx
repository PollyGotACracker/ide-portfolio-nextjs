import { getRepoCommits, getRepoInfo } from "@/apis/github";
import { getRecentPosts } from "@/apis/blog";
import Footer from "./Footer";

const POST_LIMIT = 5;

export default async function FooterFetched() {
  const [data, commits, posts] = await Promise.all([
    getRepoInfo().catch(() => null),
    getRepoCommits({ perPage: 1 }).catch(() => null),
    getRecentPosts(POST_LIMIT).catch(() => []),
  ]);
  return <Footer data={data} commit={commits?.[0] ?? null} posts={posts} />;
}

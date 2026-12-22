import Markdown from "@/components/Markdown";
import { readMd } from "@/utils/readFile";
import { SUBJECTS_DIR } from "@/constants/dir";

export default async function Page({
  params,
}: {
  params: Promise<{ name: string }>;
}) {
  const { name } = await params;
  const data = await readMd(SUBJECTS_DIR, `${name}.md`);
  return <Markdown>{data}</Markdown>;
}

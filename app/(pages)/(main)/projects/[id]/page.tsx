import { readLinked } from "@/utils/readFile";
import type { ProjectType } from "@/types/Data";
import { FILES } from "@/constants/dir";
import { TOY_TYPE } from "@/constants/path";
import Project from "@/features/portfolio/Project";

export default async function Page({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ type: string }>;
}) {
  const { id } = await params;
  const { type } = await searchParams;
  const fileName = type === TOY_TYPE ? FILES.PROJECTS_TOY : FILES.PROJECTS;
  const data = await readLinked<ProjectType>(fileName);
  return <Project data={data[Number(id)]} />;
}

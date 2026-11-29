import { readLinked } from "@/utils/readFile";
import type { ProjectType } from "@/types/Data";
import { FILES } from "@/constants/dir";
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
  const fileName = type === "toy" ? FILES.PROJECTS_TOY : FILES.PROJECTS;
  const data = await readLinked<ProjectType>(fileName);
  return <Project data={data[Number(id)]} />;
}

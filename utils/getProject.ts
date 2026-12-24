import { notFound } from "next/navigation";
import type { ProjectType } from "@/types/Data";
import { FILES } from "@/constants/dir";
import { TOY_TYPE } from "@/constants/path";
import { getDisplayPath } from "./getPath";
import { readLinked } from "./readFile";

export interface ProjectPageProps {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ type: string }>;
}

/** 주소의 id(프로젝트 제목)와 type에 맞는 프로젝트. 없으면 404 */
export async function getProject({ params, searchParams }: ProjectPageProps) {
  const { id } = await params;
  const { type } = await searchParams;
  const fileName = type === TOY_TYPE ? FILES.PROJECTS_TOY : FILES.PROJECTS;
  const data = await readLinked<ProjectType>(fileName);
  const title = getDisplayPath(id);
  return data.find((project) => project.title === title) ?? notFound();
}

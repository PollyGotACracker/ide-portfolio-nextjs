/** 검색 인덱스에 포함할 토이 프로젝트 상세 페이지의 주소 매개변수 목록. 검색 인덱스를 생성할 때 사용한다. */

import { FILES } from "@/constants/dir";
import { TOY_QUERY } from "@/constants/path";
import type { ProjectType } from "@/types/Data";

export default async function searchParams({ readJson }: {
  readJson: (file: string) => Promise<ProjectType[]>;
}) {
  const toys = await readJson(FILES.PROJECTS_TOY);
  return toys.map(({ title }) => encodeURIComponent(title) + TOY_QUERY);
}

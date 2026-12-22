/** 검색 인덱스에 포함할 과목 상세 페이지의 주소 매개변수 목록. 검색 인덱스를 생성할 때 사용한다. */

import { SUBJECTS_DIR } from "@/constants/dir";

export default async function searchParams({
  listFiles,
}: {
  listFiles: (dir: string) => Promise<string[]>;
}) {
  const files = await listFiles(SUBJECTS_DIR);
  return files
    .filter((file) => file.endsWith(".md"))
    .map((file) => encodeURIComponent(file.slice(0, -3)));
}

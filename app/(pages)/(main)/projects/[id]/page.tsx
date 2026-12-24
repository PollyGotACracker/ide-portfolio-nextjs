import PixelScene from "@/components/PixelScene";
import Project from "@/features/portfolio/Project";
import { getProject, type ProjectPageProps } from "@/utils/getProject";

export default async function Page(props: ProjectPageProps) {
  return (
    <>
      <PixelScene dim />
      <Project data={await getProject(props)} />
    </>
  );
}

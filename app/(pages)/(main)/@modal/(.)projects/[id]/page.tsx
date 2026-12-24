import { getProject, type ProjectPageProps } from "@/utils/getProject";
import ProjectDialog from "./ProjectDialog";

export default async function Page(props: ProjectPageProps) {
  return <ProjectDialog project={await getProject(props)} />;
}

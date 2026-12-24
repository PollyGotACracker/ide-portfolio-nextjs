import SourceControl from "./SourceControl";
import { getUserActivities } from "@/apis/github";

export default async function SourceControlFetched() {
  const data = await getUserActivities().catch(() => []);
  return <SourceControl data={data} />;
}

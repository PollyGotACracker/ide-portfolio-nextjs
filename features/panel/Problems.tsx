import styles from "./Problems.module.css";
import pixelBoxStyles from "@/components/PixelBox.module.css";
import { getJsonFile } from "@/utils/getFile";
import { FILES_EXTRA } from "@/constants/dir";
import { ProblemType } from "@/types/Data";
import { cn } from "@/utils/cn";
import CircleX from "@/components/svgs/CircleX";
import TriangleAlert from "@/components/svgs/TriangleAlert";

const ICONS = {
  error: <CircleX className={styles.error} role="img" aria-label="경고" />,
  warning: (
    <TriangleAlert className={styles.warning} role="img" aria-label="주의" />
  ),
};

export default async function Problems() {
  const data = await getJsonFile<ProblemType[]>(...FILES_EXTRA.PROBLEMS);
  return (
    <ul className={cn(styles.problems, "scrollbar")}>
      {data.map(({ type, message }) => (
        <li className={cn(styles.item, pixelBoxStyles.pixelBox)} key={message}>
          {ICONS[type]}
          <span>{message}</span>
        </li>
      ))}
      {!!!data.length && "No problems have been detected in the workspace."}
    </ul>
  );
}

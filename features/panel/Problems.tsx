import styles from "./Problems.module.css";
import { getJsonFile } from "@/utils/getFile";
import { FILES_EXTRA } from "@/constants/dir";
import { ProblemType } from "@/types/Data";
import { cn } from "@/utils/cn";
import { Bug } from "pixelarticons/react";

export default async function Problems() {
  const data = await getJsonFile<ProblemType[]>(...FILES_EXTRA.PROBLEMS);
  return (
    <ul className={cn(styles.problems, "scrollbar")}>
      {data.map((i) => (
        <li className={styles.item} key={i}>
          <Bug width={18} height={18} />
          <span>{i}</span>
        </li>
      ))}
      {!!!data.length && "No problems have been detected in the workspace."}
    </ul>
  );
}

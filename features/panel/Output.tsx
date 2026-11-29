import styles from "./Output.module.css";
import { getJsonFile } from "@/utils/getFile";
import { OutputType } from "@/types/Data";
import { FILES_EXTRA } from "@/constants/dir";
import { cn } from "@/utils/cn";
import { GitBranch } from "pixelarticons/react";

export default async function Output() {
  const data = await getJsonFile<OutputType[]>(...FILES_EXTRA.OUTPUT);
  return (
    <ul className={cn(styles.output, "scrollbar")}>
      {data.map((i) => (
        <li className={styles.release} key={i.version}>
          <div className={styles.version}>
            <GitBranch width={18} height={18} />
            <span>{i.version}</span>
          </div>
          <ul className={styles.features}>
            {i.features.map((j) => (
              <li key={j}>{j}</li>
            ))}
          </ul>
        </li>
      ))}
    </ul>
  );
}

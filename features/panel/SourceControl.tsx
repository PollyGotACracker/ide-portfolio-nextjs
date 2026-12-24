"use client";

import styles from "./SourceControl.module.css";
import useClientValue from "@/hooks/useClientValue";
import Link from "next/link";
import dayjs from "dayjs";
import Details from "@/components/Details";
import TimeAgo from "@/components/TimeAgo";
import { RepoActivity } from "@/types/Github";
import { cn } from "@/utils/cn";

const DATE_FORMAT = "YYYY-MM-DD";
const getToday = () => dayjs().format(DATE_FORMAT);

export default function SourceControl({ data }: { data: RepoActivity[] }) {
  // 서버와 사용자의 시간대가 다를 수 있으므로 클라이언트에서 오늘 날짜를 계산
  const today = useClientValue(getToday, "");

  return (
    <Details title="graph" disabled showScrollbar={true}>
      <ul className={styles.eventList}>
        {data &&
          data.map((e) => {
            const repoName = e.repo.split("/").at(-1);
            return (
              <li
                className={cn(
                  styles.event,
                  dayjs(e.timestamp).format(DATE_FORMAT) === today &&
                    styles.today,
                )}
                key={`${e.repo}:${e.id}`}
              >
                <Link
                  className={styles.eventLink}
                  href={`https://github.com/${e.repo}/commit/${e.after}`}
                  target="_blank"
                >
                  <span className={styles.eventWrapper}>
                    <span className={styles.eventType}>Push:</span>
                    <span className={styles.repoName}>{repoName}</span>
                  </span>
                  <span className={styles.desc}>
                    <span className={styles.refText}>
                      {getRefText(e.ref)}
                    </span>
                    <TimeAgo date={e.timestamp} />
                  </span>
                </Link>
              </li>
            );
          })}
      </ul>
    </Details>
  );
}

function getRefText(ref: string) {
  return ref.replace(/^refs\/(heads|tags)\//, "");
}

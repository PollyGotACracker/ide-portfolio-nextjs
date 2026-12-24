"use client";

import { useEffect, useSyncExternalStore } from "react";
import dayjs from "dayjs";
import relativeTime from "dayjs/plugin/relativeTime";
import updateLocale from "dayjs/plugin/updateLocale";

/**
 * [Issue] SSR 빌드 시점으로 'n분 전' 텍스트가 고정되는 문제
 * 클라이언트에서 한번 더 렌더링 필요
 */

dayjs.extend(relativeTime);
dayjs.extend(updateLocale);
// 좁은 패널에 맞춰 단위를 줄여서 표시 (30 minutes ago -> 30m ago)
dayjs.updateLocale("en", {
  relativeTime: {
    future: "in %s",
    past: "%s ago",
    s: "%ds",
    m: "1m",
    mm: "%dm",
    h: "1h",
    hh: "%dh",
    d: "1d",
    dd: "%dd",
    M: "1mo",
    MM: "%dmo",
    y: "1y",
    yy: "%dy",
  },
});

const listeners = new Set<() => void>();
const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

export default function TimeAgo({ date }: { date: string }) {
  const timeAgo = useSyncExternalStore(
    subscribe,
    () => dayjs(date).fromNow(),
    () => "",
  );

  useEffect(() => {
    const id = setInterval(() => {
      listeners.forEach((listener) => listener());
    }, 60 * 1000);
    return () => clearInterval(id);
  }, []);

  return <span>{timeAgo}</span>;
}

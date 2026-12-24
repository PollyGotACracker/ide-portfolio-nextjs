"use client";

import { useLayoutEffect } from "react";
import RootErrorPage from "../error";
import { useActiveId } from "@/providers/ActiveIdProvider";

export default function ErrorPage({
  reset,
}: {
  error?: Error & { digest?: string };
  reset: () => void;
}) {
  const { setHasError } = useActiveId();

  // 헤더 탭과 경로에 500을 표시하고, 화면을 벗어나면 해제
  useLayoutEffect(() => {
    setHasError(true);
    return () => setHasError(false);
  }, [setHasError]);

  return <RootErrorPage reset={reset} />;
}

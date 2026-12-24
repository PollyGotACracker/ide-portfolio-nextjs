"use client";

import Status from "@/components/Status";
import ErrResetButton from "@/components/ErrResetButton";
import GoHomeButton from "@/components/GoHomeButton";
import { MESSAGES } from "@/constants/string";

export default function ErrorPage({
  reset,
}: {
  error?: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <Status status={500} message={MESSAGES.PAGE_ERROR}>
      <ErrResetButton onClick={reset} />
      <GoHomeButton />
    </Status>
  );
}

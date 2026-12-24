"use client";

import { useEffect } from "react";
import Status from "@/components/Status";
import ErrResetButton from "@/components/ErrResetButton";
import GoHomeButton from "@/components/GoHomeButton";
import { COOKIE_FONT_SIZE, FONT_SIZE_SCALE_LARGE } from "@/utils/theme";

export default function GlobalErrorPage({
  reset,
}: {
  error?: Error & { digest?: string };
  reset: () => void;
}) {
  // 루트 레이아웃을 대체하는 화면이므로 글자 크기 배율을 직접 적용
  useEffect(() => {
    if (document.cookie.includes(`font_size=${COOKIE_FONT_SIZE.INIT}`)) {
      document.documentElement.style.setProperty(
        "--font-size-scale",
        FONT_SIZE_SCALE_LARGE,
      );
    }
  }, []);

  return (
    <html>
      <body>
        <Status status={500} message="치명적인 오류가 발생했습니다.">
          <ErrResetButton onClick={reset} />
          <GoHomeButton />
        </Status>
      </body>
    </html>
  );
}

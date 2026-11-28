"use client";

import styles from "./MainScroller.module.css";
import { ArrowBigDown } from "pixelarticons/react";

export default function MainScroller() {
  const onClick = () => {
    const element = document.querySelector("[id]");
    if (element) {
      element.scrollIntoView({
        behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
          ? "instant"
          : "smooth",
        block: "start",
        inline: "nearest",
      });
    }
  };

  return (
    <button
      type="button"
      aria-label="다음 섹션으로 이동"
      onClick={onClick}
      className={styles.chevron}
    >
      <ArrowBigDown />
    </button>
  );
}

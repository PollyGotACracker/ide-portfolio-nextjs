"use client";

import styles from "./Footer.module.css";
import { useRef } from "react";
import { cn } from "@/utils/cn";

interface FooterTooltipProps {
  id?: string;
  info: string;
  className?: string;
  children: React.ReactNode;
}

// 마우스를 올렸을 때만 표시하고, 터치로 누를 때는 children의 동작만 실행
export default function FooterTooltip({
  id,
  info,
  className,
  children,
}: FooterTooltipProps) {
  const infoRef = useRef<HTMLDivElement>(null);

  function handlePointerEnter(e: React.PointerEvent) {
    // 열려 있는 알림 목록이 hover로 닫히지 않도록 제외
    if (e.pointerType !== "mouse" || document.querySelector(":popover-open"))
      return;
    infoRef.current?.showPopover();
  }
  function handlePointerLeave(e: React.PointerEvent) {
    if (e.pointerType === "mouse") infoRef.current?.hidePopover();
  }

  return (
    <div
      className={cn(styles.tooltip, className)}
      onPointerEnter={handlePointerEnter}
      onPointerLeave={handlePointerLeave}
    >
      {children}
      <div
        ref={infoRef}
        id={id}
        role="tooltip"
        popover="auto"
        className={styles.info}
      >
        {info}
      </div>
    </div>
  );
}

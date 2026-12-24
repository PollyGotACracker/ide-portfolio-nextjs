"use client";

import styles from "./SidePanel.module.css";
import { useEffect, useRef, useState } from "react";
import { usePanel } from "@/providers/PanelProvider";
import Codicon from "@/components/Codicon";
import { cn } from "@/utils/cn";

interface SidePanelProps {
  explorer: React.ReactNode;
  search: React.ReactNode;
  sourceControl: React.ReactNode;
  extensions: React.ReactNode;
}

export default function SidePanel({
  explorer,
  search,
  sourceControl,
  extensions,
}: SidePanelProps) {
  const { showSide } = usePanel();
  const [activeMenu, setActiveMenu] = useState<Menu>("explorer");
  const searchRef = useRef<HTMLDivElement>(null);

  // Search는 숨긴 상태로 유지되므로 표시될 때마다 입력창에 포커스
  useEffect(() => {
    if (activeMenu !== "search" || !showSide) return;
    searchRef.current?.querySelector("input")?.focus({ preventScroll: true });
  }, [activeMenu, showSide]);

  const MENU_CONFIG = {
    explorer: { icon: "files", name: "Files", scrollbar: true, comp: explorer },
    search: { icon: "search", name: "Search", scrollbar: true, comp: search },
    sourceControl: {
      icon: "source-control",
      name: "Source Control",
      scrollbar: false,
      comp: sourceControl,
    },
    extensions: {
      icon: "extensions",
      name: "Extensions",
      scrollbar: false,
      comp: extensions,
    },
  } as const;
  type Menu = keyof typeof MENU_CONFIG;

  function renderButton(id: Menu) {
    return (
      <button
        className={cn(styles.menuButton, activeMenu === id && styles.active)}
        onClick={() => setActiveMenu(id)}
        name={MENU_CONFIG[id].name}
      >
        <Codicon name={MENU_CONFIG[id].icon} />
      </button>
    );
  }

  return (
    <aside className={styles.sidebar}>
      <div className={styles.menuList}>
        {renderButton("explorer")}
        {renderButton("search")}
        {renderButton("sourceControl")}
        {renderButton("extensions")}
      </div>
      <div
        className={cn(
          styles.contentWrapper,
          MENU_CONFIG[activeMenu].scrollbar ? "scrollbar" : "scrollbarHidden",
        )}
      >
        {activeMenu !== "search" && MENU_CONFIG[activeMenu].comp}
        <div ref={searchRef} hidden={activeMenu !== "search"}>
          {search}
        </div>
      </div>
    </aside>
  );
}

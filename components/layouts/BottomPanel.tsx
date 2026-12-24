"use client";

import styles from "./BottomPanel.module.css";
import activeTabStyles from "./ActiveTab.module.css";
import { Nanum_Gothic_Coding } from "next/font/google";
import { useState } from "react";
import { usePanel } from "@/providers/PanelProvider";
import Codicon from "@/components/Codicon";
import { cn } from "@/utils/cn";

const nanumGothicCoding = Nanum_Gothic_Coding({
  weight: ["400", "700"],
  variable: "--font-nanum-gothic-coding",
  preload: false,
});

interface BottomPanelProps {
  problems: React.ReactNode;
  output: React.ReactNode;
  terminal: React.ReactNode;
}

export default function BottomPanel({
  problems,
  output,
  terminal,
}: BottomPanelProps) {
  const { setShowBottom } = usePanel();
  const [activeMenu, setActiveMenu] = useState<Menu>("terminal");

  const MENU_CONFIG = {
    problems: { name: "Problems", comp: problems },
    output: { name: "Output", comp: output },
    terminal: { name: "Terminal", comp: terminal },
  } as const;
  type Menu = keyof typeof MENU_CONFIG;

  function renderButton(id: Menu) {
    return (
      <button
        className={cn(
          styles.menuButton,
          activeMenu === id && cn(styles.active, activeTabStyles.activeTab),
        )}
        onClick={() => setActiveMenu(id)}
        name={MENU_CONFIG[id].name}
      >
        {MENU_CONFIG[id].name}
      </button>
    );
  }

  return (
    <div className={styles.bottom}>
      <div className={styles.menuList}>
        {renderButton("problems")}
        {renderButton("output")}
        {renderButton("terminal")}
        <button
          className={styles.closeButton}
          onClick={() => setShowBottom(false)}
        >
          <Codicon name="close" />
        </button>
      </div>
      <div className={cn(styles.content, nanumGothicCoding.variable)}>
        {MENU_CONFIG[activeMenu].comp}
      </div>
    </div>
  );
}

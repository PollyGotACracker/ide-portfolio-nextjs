"use client";

import styles from "./Header.module.css";
import { useSyncExternalStore } from "react";
import { usePanel } from "@/providers/PanelProvider";
import CONFIG from "@/constants/config";
import { checkWindows } from "@/utils/checker";
import ButtonChip from "@/components/ButtonChip";
import { ArrowLeftBox, ArrowRightBox } from "pixelarticons/react";
import LayoutPanel from "@/components/svgs/LayoutPanel";
import LayoutSidebarRight from "@/components/svgs/LayoutSidebarRight";
import { cn } from "@/utils/cn";

const subscribe = () => () => {};
const getSnapshot = () => checkWindows();
const getServerSnapshot = () => undefined;
const ICON_SIZE = { width: 20, height: 20 };

export default function Header() {
  const { toggleBottom, toggleSide, goHome, goBack, goForward } = usePanel();
  const isWindows = useSyncExternalStore(
    subscribe,
    getSnapshot,
    getServerSnapshot,
  );

  const TITLE_GO_BACK = isWindows ? "Alt+LeftArrow" : "Ctrl+-";
  const TITLE_GO_FOR = isWindows ? "Alt+RightArrow" : "Ctrl+Shift+-";
  const TITLE_BOTTOM = isWindows ? "Ctrl+J" : "Cmd+J";
  const TITLE_SIDE = isWindows ? "Ctrl+B" : "Cmd+B";

  return (
    <header className={styles.header}>
      <div className={styles.buttonList}>
        <ButtonChip
          className={styles.historyButton}
          onClick={goBack}
          title={`Go Back (${TITLE_GO_BACK})`}
        >
          <ArrowLeftBox {...ICON_SIZE} />
        </ButtonChip>
        <ButtonChip
          className={styles.historyButton}
          onClick={goForward}
          title={`Go Forward (${TITLE_GO_FOR})`}
        >
          <ArrowRightBox {...ICON_SIZE} />
        </ButtonChip>
      </div>
      <ButtonChip className={styles.title} onClick={goHome}>
        {CONFIG.NICKNAME}
      </ButtonChip>
      <div className={styles.buttonList}>
        <ButtonChip
          className={cn(styles.toggleButton, styles.bottom)}
          onClick={toggleBottom}
          title={`Toggle Panel (${TITLE_BOTTOM})`}
        >
          <LayoutPanel {...ICON_SIZE} />
        </ButtonChip>
        <ButtonChip
          className={cn(styles.toggleButton, styles.right)}
          onClick={toggleSide}
          title={`Toggle Side Bar (${TITLE_SIDE})`}
        >
          <LayoutSidebarRight {...ICON_SIZE} />
        </ButtonChip>
      </div>
    </header>
  );
}

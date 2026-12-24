"use client";

import styles from "./Header.module.css";
import useClientValue from "@/hooks/useClientValue";
import { usePanel } from "@/providers/PanelProvider";
import CONFIG from "@/constants/config";
import { checkWindows } from "@/utils/checker";
import ButtonChip from "@/components/ButtonChip";
import ArrowLeft from "@/components/svgs/ArrowLeft";
import LayoutPanel from "@/components/svgs/LayoutPanel";
import LayoutSidebarLeft from "@/components/svgs/LayoutSidebarLeft";
import { cn } from "@/utils/cn";

const ICON_SIZE = { width: 20, height: 20 };

export default function Header() {
  const { toggleBottom, toggleSide, goHome, goBack, goForward } = usePanel();
  const isWindows = useClientValue(checkWindows, undefined);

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
          <ArrowLeft {...ICON_SIZE} />
        </ButtonChip>
        <ButtonChip
          className={styles.historyButton}
          onClick={goForward}
          title={`Go Forward (${TITLE_GO_FOR})`}
        >
          <ArrowLeft {...ICON_SIZE} style={{ transform: "scaleX(-1)" }} />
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
          <LayoutSidebarLeft {...ICON_SIZE} />
        </ButtonChip>
      </div>
    </header>
  );
}

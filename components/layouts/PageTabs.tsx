"use client";

import styles from "./PageTabs.module.css";
import activeTabStyles from "./ActiveTab.module.css";
import buttonChipStyles from "@/components/ButtonChip.module.css";
import { Download } from "pixelarticons/react";
import Link from "next/link";
import { useEffect, useRef } from "react";
import { useActiveId } from "@/providers/ActiveIdProvider";
import { HeadingItem, PAGE_HEADINGS, PAGE_MAP } from "@/constants/label";
import { portfolioPdfPath } from "@/constants/path";
import FileIcon from "@/components/FileIcon";
import { cn } from "@/utils/cn";
import { getDisplayPath } from "@/utils/getPath";
import { navigateToSection } from "@/utils/navigateToSection";

export default function PageTabs() {
  const { activeId, parentPath, lastPathId, pathname, status } =
    useActiveId();
  const pageLabel = PAGE_MAP.get(parentPath);
  const headings = !lastPathId && PAGE_HEADINGS.get(parentPath);
  const pageName = getDisplayPath(lastPathId.split("/").at(-1) ?? "");

  const containerRef = useRef<HTMLUListElement>(null);
  const activeTabRef = useRef<HTMLLIElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    const activeTab = activeTabRef.current;
    if (!container || !activeTab) return;

    const containerRect = container.getBoundingClientRect();
    const tabRect = activeTab.getBoundingClientRect();

    // container 중앙 및 활성탭 중앙으로 이동
    const offset =
      activeTab.offsetLeft -
      container.offsetLeft -
      containerRect.width / 2 +
      tabRect.width / 2;

    container.scrollTo({ left: offset, behavior: "smooth" });
  }, [activeId]);

  return (
    <div className={styles.pageTabs}>
      <ul className={cn(styles.tabList, "scrollbarHidden")} ref={containerRef}>
        {!status &&
          headings &&
          headings.map((e) => {
            const href = !!e.separator
              ? `${parentPath}${e.separator}${e.id}`
              : `/${e.id}`;
            const isMatched = !!e.separator
              ? activeId === e.id
              : pathname === href;

            return (
              <Tab
                key={e.id}
                href={href}
                ref={isMatched ? activeTabRef : null}
                isMatched={isMatched}
                id={e.id}
                label={e.label}
              />
            );
          })}
        {!status && !headings && (
          <Tab
            href={pathname}
            isMatched
            id={parentPath.slice(1)}
            label={pageName || pageLabel || parentPath.slice(1)}
          />
        )}
        {status && <StatusTab status={status} />}
      </ul>
      <div className={styles.rightWrapper}>
        <DownloadLink />
      </div>
    </div>
  );
}

type TabProps = {
  href: string;
  isMatched: boolean;
  ref?: React.Ref<HTMLLIElement>;
} & Pick<HeadingItem, "id" | "label">;

function Tab({ href, isMatched, id, label, ref }: TabProps) {
  return (
    <li ref={ref}>
      <Link
        href={href}
        onNavigate={(e) => navigateToSection(e, href)}
        className={cn(
          styles.tab,
          isMatched && cn(styles.active, activeTabStyles.activeTab),
        )}
      >
        <FileIcon name={id} />
        <span className={styles.tabLabel}>{label}</span>
      </Link>
    </li>
  );
}

function StatusTab({ status }: { status: string }) {
  return (
    <li className={cn(styles.tab, styles.lost, activeTabStyles.activeTab)}>
      <FileIcon name={status} />
      <span className={styles.tabLabel}>{status}</span>
    </li>
  );
}

function DownloadLink() {
  return (
    <a
      className={cn(buttonChipStyles.button, styles.download)}
      href={portfolioPdfPath(process.env.NODE_ENV === "development")}
      title="포트폴리오 다운로드"
      download="portfolio.pdf"
    >
      <Download width={20} />
    </a>
  );
}

"use client";

import styles from "./Breadcrumb.module.css";
import { RiFolderOpenFill } from "react-icons/ri";
import Codicon from "@/components/Codicon";
import FileIcon from "@/components/FileIcon";
import { useActiveId } from "@/providers/ActiveIdProvider";
import { PAGE_HEADINGS, PAGE_MAP } from "@/constants/label";
import { PATHS } from "@/constants/path";
import { getDisplayPath } from "@/utils/getPath";

export default function Breadcrumb() {
  const { activeId, parentPath, lastPathId, status } = useActiveId();
  const page = parentPath.slice(1);
  const parent = PAGE_MAP.get(parentPath) ?? page;
  const isHome = !status && parentPath === PATHS.HOME;
  const child = lastPathId
    ? { icon: page, label: getDisplayPath(lastPathId) }
    : isHome &&
      PAGE_HEADINGS.get(PATHS.HOME)
        ?.filter((e) => e.id === activeId)
        .map((e) => ({ icon: e.id, label: e.label }))[0];
  const hasChild = !status && !!child;

  return (
    <nav className={styles.breadcrumb} aria-label="Breadcrumb">
      <span className={styles.item}>
        {/* 아이콘은 마지막 항목에만 표시 */}
        {!hasChild &&
          (isHome ? (
            <RiFolderOpenFill color="var(--color-icon-blue)" aria-hidden />
          ) : (
            <FileIcon name={status || page} />
          ))}
        {status || parent}
      </span>
      {hasChild && (
        <>
          <Codicon name="chevron-right" />
          <span className={styles.item}>
            <FileIcon name={child.icon} />
            {child.label}
          </span>
        </>
      )}
    </nav>
  );
}

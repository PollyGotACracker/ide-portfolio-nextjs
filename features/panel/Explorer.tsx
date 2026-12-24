"use client";

import styles from "./Explorer.module.css";
import Link from "next/link";
import { useActiveId } from "@/providers/ActiveIdProvider";
import { usePanel } from "@/providers/PanelProvider";
import {
  PAGES,
  HOME_HEADINGS,
  FILES,
  INDEPENDENT_HEADINGS,
  EXTERNAL_LINKS,
} from "@/constants/label";
import Details from "@/components/Details";
import { RiFolderFill, RiFolderOpenFill } from "react-icons/ri";
import { ExternalLink } from "pixelarticons/react";
import FileIcon from "@/components/FileIcon";
import { cn } from "@/utils/cn";
import { navigateToSection } from "@/utils/navigateToSection";

export default function Explorer() {
  const { closeMobileSide } = usePanel();
  const { activeId, parentPath } = useActiveId();

  function handleOptionalClose(e: React.SyntheticEvent) {
    const target = e.target as HTMLElement;
    const anchor = target.closest("a");
    if (anchor) {
      closeMobileSide();
    }
  }

  function renderPage(page: Page, menu: SubPage[]) {
    const isActive = parentPath === page.param;

    return (
      <Details
        cClassName={cn(
          styles.menuContainer,
          isActive && styles.containerActive,
        )}
        className={styles.menu}
        title={<div className={styles.menuLink}>{page.label}</div>}
        openIcon={<RiFolderOpenFill className={styles.icon} color="var(--color-icon-blue)" />}
        closeIcon={<RiFolderFill className={styles.icon} color="var(--color-icon-blue)" />}
        initialOpen={isActive}
        showTransition={false}
      >
        {renderSubpages(page.param, menu)}
      </Details>
    );
  }

  function renderSubpages(
    param: Page["param"],
    menu: SubPage[],
    external = false,
  ) {
    return (
      <ul className={styles.submenuList}>
        {menu.map(({ id, label, separator }) => {
          const isActive = !!id && activeId === id;
          const href = `${param}${separator}${id}`;

          return (
            <li
              className={cn(
                styles.submenu,
                isActive && styles.active,
              )}
              key={id}
            >
              <MenuLink
                href={href}
                icon={id || "blog"}
                external={external}
              >
                {label}
              </MenuLink>
            </li>
          );
        })}
      </ul>
    );
  }

  return (
    <>
      <Details title="explorer" disabled>
        {null}
      </Details>
      <Details title="pages" onClick={handleOptionalClose}>
        <nav>
          {renderPage(PAGES.HOME, HomeHeadings)}
          {IndependentHeadings.map((e) => {
            const href = `/${e.id}`;
            const isActive = parentPath === href;
            return (
              <li
                className={cn(styles.submenu, isActive && styles.active)}
                key={e.id}
              >
                <MenuLink href={href} icon={e.id}>
                  {e.label}
                </MenuLink>
              </li>
            );
          })}
        </nav>
      </Details>
      <Details title="documents">
        {renderSubpages(PAGES.FILES.param, Files)}
      </Details>
      <Details title="external links">
        {renderSubpages(PAGES.BLOG.param, ExternalLinks, true)}
      </Details>
    </>
  );
}

interface MenuLinkProps {
  href: string;
  icon: string;
  children: React.ReactNode;
  external?: boolean;
}
function MenuLink({
  href,
  icon,
  children,
  external = false,
}: MenuLinkProps) {
  return (
    <Link
      className={styles.submenuLink}
      href={href}
      // 모달로 열리는 문서는 뒤 화면의 스크롤 위치 유지
      scroll={!href.startsWith(PAGES.FILES.param)}
      onNavigate={(e) => navigateToSection(e, href)}
      target={!external ? "_self" : "_blank"}
    >
      <FileIcon name={icon} className={styles.icon} />
      {children}
      {external && (
        <ExternalLink
          className={styles.external}
          width={16}
          role="img"
          aria-label="외부 사이트"
        />
      )}
    </Link>
  );
}

interface Page {
  param: string;
  label: string;
}
interface SubPage {
  id: string;
  label: string;
  separator: string;
}

const HomeHeadings: SubPage[] = Object.values(HOME_HEADINGS);
const IndependentHeadings: SubPage[] = Object.values(INDEPENDENT_HEADINGS);
const ExternalLinks: SubPage[] = Object.values(EXTERNAL_LINKS);
const Files: SubPage[] = Object.values(FILES);

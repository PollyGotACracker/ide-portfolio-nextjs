"use client";

import styles from "./MainLayoutInner.module.css";
import { usePanel } from "@/providers/PanelProvider";
import Header from "./Header";
import PageTabs from "./PageTabs";
import Breadcrumb from "./Breadcrumb";
import { cn } from "@/utils/cn";
import SearchHighlight from "../SearchHighlight";

interface MainLayoutProps {
  children: React.ReactNode;
  aside: React.ReactNode;
  bottom: React.ReactNode;
  footer: React.ReactNode;
}
export default function MainLayoutInner({
  children,
  aside,
  bottom,
  footer,
}: MainLayoutProps) {
  const { showSide, showBottom, setShowSide } = usePanel();

  return (
    <div
      className={styles.container}
      data-side={showSide}
      data-bottom={showBottom}
    >
      <Header />
      <div className={styles.editor}>
        <PageTabs />
        <Breadcrumb />
        <main className={cn(styles.main, "scrollbar")}>
          {children}
          <SearchHighlight />
        </main>
      </div>
      {aside}
      {bottom}
      {footer}
      <div className={styles.overlay} onClick={() => setShowSide(false)} />
    </div>
  );
}

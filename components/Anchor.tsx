import Link from "next/link";
import type { ComponentProps } from "react";
import { cn } from "@/utils/cn";
import styles from "./Anchor.module.css";

type AnchorProps = Omit<ComponentProps<typeof Link>, "href"> & {
  href?: ComponentProps<typeof Link>["href"];
  isActive?: boolean;
};

export default function Anchor({
  href,
  className,
  children,
  isActive = true,
  ...props
}: AnchorProps) {
  if (!href || !isActive)
    return <span className={styles.inactive}>{children}</span>;

  const isExternal = typeof href === "string" && href.startsWith("http");
  // flex/grid 부모 안에서도 링크가 inline으로 남아 글자 영역만 클릭되도록 span으로 감쌈
  return (
    <span>
      <Link
        href={href}
        prefetch={false}
        target={isExternal ? "_blank" : undefined}
        rel={isExternal ? "noopener noreferrer" : undefined}
        className={cn(styles.anchor, className)}
        {...props}
      >
        {children}
      </Link>
    </span>
  );
}

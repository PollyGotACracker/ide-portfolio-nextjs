"use client";

import styles from "./Notifications.module.css";
import { useState } from "react";
import Link from "next/link";
import useClientValue from "@/hooks/useClientValue";
import Codicon from "@/components/Codicon";
import FooterTooltip from "./FooterTooltip";
import { PATHS } from "@/constants/path";
import { BlogPost } from "@/types/Blog";
import { cn } from "@/utils/cn";

const POPOVER_ID = "notifications";
const COOKIE_SEEN_POSTS = "seen_posts";
const COOKIE_MAX_AGE = 31536000;

function readSeenLinks() {
  const value = document.cookie
    .split("; ")
    .find((cookie) => cookie.startsWith(`${COOKIE_SEEN_POSTS}=`))
    ?.split("=")[1];
  return value ? decodeURIComponent(value).split(",") : [];
}

function saveSeenLinks(posts: BlogPost[]) {
  const value = encodeURIComponent(posts.map(({ link }) => link).join(","));
  document.cookie = `${COOKIE_SEEN_POSTS}=${value};path=/;max-age=${COOKIE_MAX_AGE}`;
}

interface NotificationsProps {
  posts: BlogPost[];
}

export default function Notifications({ posts }: NotificationsProps) {
  const [isChecked, setIsChecked] = useState(false);
  const hasUnseenPost = useClientValue(() => {
    const seenLinks = readSeenLinks();
    return posts.some(({ link }) => !seenLinks.includes(link));
  }, false);
  const showDot = hasUnseenPost && !isChecked;

  function handleToggle(e: React.ToggleEvent) {
    if (e.newState !== "open" || !posts.length) return;
    saveSeenLinks(posts);
    setIsChecked(true);
  }

  return (
    <div>
      <FooterTooltip info="Notifications">
        <button
          type="button"
          className={styles.button}
          popoverTarget={POPOVER_ID}
          aria-label={showDot ? "알림, 새 글 있음" : "알림"}
        >
          <Codicon name={showDot ? "bell-dot" : "bell"} />
        </button>
      </FooterTooltip>
      <section
        id={POPOVER_ID}
        popover="auto"
        aria-label="블로그 새 글"
        className={cn(styles.popover, "scrollbar")}
        onToggle={handleToggle}
      >
        <h2 className={styles.title}>블로그 새 글</h2>
        {posts.length ? (
          <ul>
            {posts.map(({ title, link, date }) => (
              <li key={link}>
                <Link className={styles.post} href={link} target="_blank">
                  <span>{title}</span>
                  <time className={styles.date} dateTime={date}>
                    {date}
                  </time>
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <p className={styles.empty}>새 글을 불러오지 못했습니다.</p>
        )}
        <Link
          className={styles.blogLink}
          href={PATHS.EXTERNAL_BLOG}
          target="_blank"
        >
          블로그 열기
        </Link>
      </section>
    </div>
  );
}

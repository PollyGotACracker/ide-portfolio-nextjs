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
          aria-label={showDot ? "Notifications, new posts available" : "Notifications"}
        >
          <Codicon name={showDot ? "bell-dot" : "bell"} />
        </button>
      </FooterTooltip>
      <section
        id={POPOVER_ID}
        popover="auto"
        aria-label="New Blog Posts"
        className={cn(styles.popover, "scrollbar")}
        onToggle={handleToggle}
      >
        <h2 className={styles.title}>New Blog Posts</h2>
        {posts.length ? (
          <ul className={styles.list}>
            {posts.map(({ title, link, date }) => (
              <li key={link}>
                <Link className={styles.post} href={link} target="_blank">
                  <span className={styles.postTitle}>{title}</span>
                  <time className={styles.date} dateTime={date}>
                    {date}
                  </time>
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <p className={styles.empty}>Failed to load new posts.</p>
        )}
        <Link
          className={styles.blogLink}
          href={PATHS.EXTERNAL_BLOG}
          target="_blank"
        >
          Open Blog
        </Link>
      </section>
    </div>
  );
}

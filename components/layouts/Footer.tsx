"use client";

import styles from "./Footer.module.css";
import Link from "next/link";
import TimeAgo from "@/components/TimeAgo";
import { LuGitBranch } from "react-icons/lu";
import { FaCodeCommit } from "react-icons/fa6";
import Codicon from "@/components/Codicon";
import Notifications from "./Notifications";
import { cn } from "@/utils/cn";
import { RepoInfo, Commit } from "@/types/Github";
import { BlogPost } from "@/types/Blog";

interface FooterProps {
  data: RepoInfo | null;
  commit: Commit | null;
  posts: BlogPost[];
}

export default function Footer({ data, commit, posts }: FooterProps) {
  return (
    <footer className={styles.footer}>
      <div className={styles.wrapper}>
        {data && (
          <>
            <Link
              href={data.html_url}
              target="_blank"
              className={cn(styles.repoLink, styles.highlight)}
              title="Open a Repository"
            >
              <Codicon name="repo" className={styles.icon} />
            </Link>
            <div
              className={cn(styles.branch, styles.item, styles.highlight)}
              title={`${data.name} (Git) - ${data.default_branch}`}
            >
              <LuGitBranch />
              <span>{data.default_branch}</span>
            </div>
            <div
              className={cn(styles.name, styles.item)}
              title={`Current workspace: ${data.name}`}
            >
              {data.name}
            </div>
          </>
        )}
      </div>
      <div className={styles.wrapper}>
        {data && commit && (
          <CommitTime
            name={commit.commit.author.name}
            message={commit.commit.message}
            date={commit.commit.author.date}
          />
        )}
        {data && (
          <div
            className={cn(styles.lang, styles.item, styles.highlight)}
            title="Language"
          >
            <Codicon name="json" className={styles.icon} />
            <span>{data.language}</span>
          </div>
        )}
        <Notifications posts={posts} className={styles.highlight} />
      </div>
    </footer>
  );
}

function CommitTime({
  name,
  message,
  date,
}: {
  name: string;
  message: string;
  date: string;
}) {
  return (
    <div
      className={cn(styles.commit, styles.item)}
      title={`${name}, ${message}`}
    >
      <FaCodeCommit className={styles.icon} />
      <TimeAgo date={date} />
    </div>
  );
}

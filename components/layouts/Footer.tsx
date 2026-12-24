"use client";

import styles from "./Footer.module.css";
import { useId } from "react";
import Link from "next/link";
import TimeAgo from "@/components/TimeAgo";
import { LuGitBranch } from "react-icons/lu";
import { FaCodeCommit } from "react-icons/fa6";
import Codicon from "@/components/Codicon";
import FooterTooltip from "./FooterTooltip";
import Notifications from "./Notifications";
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
            <FooterTooltip info="Open a Repository">
              <Link
                href={data.html_url}
                target="_blank"
                className={styles.repoLink}
                aria-label="Open a Repository"
              >
                <Codicon name="repo" className={styles.icon} />
              </Link>
            </FooterTooltip>
            <InfoItem info={`${data.name} (Git) - ${data.default_branch}`}>
              <LuGitBranch />
              <span>{data.default_branch}</span>
            </InfoItem>
            <InfoItem
              className={styles.name}
              info={`Current workspace: ${data.name}`}
            >
              {data.name}
            </InfoItem>
          </>
        )}
      </div>
      <div className={styles.wrapper}>
        {data && commit && (
          <CommitTime
            message={commit.commit.message}
            date={commit.commit.author.date}
          />
        )}
        {data && (
          <InfoItem className={styles.lang} info="Language">
            <Codicon name="json" className={styles.icon} />
            <span>{data.language}</span>
          </InfoItem>
        )}
        <Notifications posts={posts} />
      </div>
    </footer>
  );
}

function CommitTime({ message, date }: { message: string; date: string }) {
  return (
    <InfoItem className={styles.commit} info={message}>
      <FaCodeCommit className={styles.icon} />
      <TimeAgo date={date} />
    </InfoItem>
  );
}

// 터치와 키보드로 누르면 설명을 표시
function InfoItem({
  info,
  className,
  children,
}: {
  info: string;
  className?: string;
  children: React.ReactNode;
}) {
  const id = useId();
  return (
    <FooterTooltip id={id} info={info} className={className}>
      <button
        type="button"
        className={styles.item}
        popoverTarget={id}
        aria-describedby={id}
      >
        {children}
      </button>
    </FooterTooltip>
  );
}

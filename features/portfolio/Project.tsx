import cardStyles from "./Card.module.css";
import styles from "./Project.module.css";
import Markdown from "@/components/Markdown";
import Heading from "@/components/Heading";
import ImageBox from "@/components/ImageBox";
import List from "@/components/List";
import type { ProjectType } from "@/types/Data";
import ProjectTypeTag from "@/components/ProjectTypeTag";
import Anchor from "@/components/Anchor";
import { Github } from "pixelarticons/react";
import { Monitor } from "pixelarticons/react";
import { Notebook } from "pixelarticons/react";
import { Calendar } from "pixelarticons/react";
import { cn } from "@/utils/cn";

interface ProjectProps {
  /** 프로젝트 데이터 */
  data: ProjectType;
  /** 카드 테두리와 배경 유무 */
  hasStyle?: boolean;
  /** 제목 유무 */
  hasTitle?: boolean;
}

const IconStyles = { width: 16 };

export default function Project({
  data,
  hasStyle = true,
  hasTitle = true,
}: ProjectProps) {
  return (
    <div
      data-search-project={hasStyle ? "" : undefined}
      className={cn(
        styles.project,
        hasStyle && cardStyles.card,
        hasStyle && styles.hasStyle,
      )}
    >
      {hasTitle && (
        <div className={cn(cardStyles.header, styles.titleWrapper)}>
          <Heading.H3 className={styles.title}>{data.title}</Heading.H3>
          <ProjectTypeTag type={data.type} />
          <DateRange startAt={data.start_at} endAt={data.end_at} />
        </div>
      )}
      {(data.repo_url || data.site_url) && (
        <div className={styles.projectLinks}>
          <RepoLink repoUrl={data.repo_url} />
          <SiteLink siteUrl={data.site_url} isActive={data.is_active} />
        </div>
      )}
      <div className={styles.content}>
        <div className={styles.overview}>
          <ImageGrid images={data.images} />
          <StackList stacks={data.stacks} />
        </div>
        <div className={styles.details}>
          <FeatureList features={data.features} />
        </div>
      </div>
      <ExtraLinks links={data.links} />
    </div>
  );
}

export function DateRange({
  startAt,
  endAt,
}: {
  startAt: ProjectType["start_at"];
  endAt?: ProjectType["end_at"];
}) {
  return (
    <div className={cn(styles.textWrapper, styles.range)}>
      <Calendar width={16} height={16} aria-hidden="true" />
      <span>{`${startAt}${endAt ? ` ~ ${endAt}` : ``}`}</span>
    </div>
  );
}

function RepoLink({ repoUrl }: { repoUrl?: ProjectType["repo_url"] }) {
  const repoName = repoUrl?.split("/").at(-1);
  if (repoUrl)
    return (
      <div className={styles.textWrapper}>
        <Github {...IconStyles} />
        <Anchor href={repoUrl}>{repoName}</Anchor>
      </div>
    );
}

function ImageGrid({ images }: Pick<ProjectType, "images">) {
  if (images?.length)
    return (
      <div className={styles.imageGrid}>
        {images?.map((i) => (
          <ImageBox key={i} src={i} alt={i} />
        ))}
      </div>
    );
}

function SiteLink({
  siteUrl,
  isActive,
}: {
  siteUrl?: ProjectType["site_url"];
  isActive?: ProjectType["is_active"];
}) {
  if (siteUrl)
    return (
      <div className={styles.textWrapper}>
        <Monitor {...IconStyles} />
        <div className={styles.linkWrapper}>
          {isActive && (
            <img
              src={`${siteUrl}/favicon.ico`}
              alt="favicon"
              width={16}
              height={16}
            />
          )}
          <Anchor href={siteUrl} isActive={isActive}>
            {siteUrl}
          </Anchor>
        </div>
      </div>
    );
}

function StackList({ stacks }: Pick<ProjectType, "stacks">) {
  return (
    <div className={styles.textWrapper}>
      <ul className={styles.stackList}>
        {stacks.map((i) => (
          <li className={styles.stack} key={i}>
            {i}
          </li>
        ))}
      </ul>
    </div>
  );
}

function FeatureList({ features }: Pick<ProjectType, "features">) {
  return (
    <List className={styles.FeatureList}>
      {features.map((i) => (
        <li className={styles.feature} key={i.title}>
          <div>
            <Markdown>{i.title}</Markdown>
            {i.details && (
              <List className={styles.detailList}>
                {i.details.map((d) => (
                  <li key={d}>
                    <Markdown>{d}</Markdown>
                  </li>
                ))}
              </List>
            )}
          </div>
        </li>
      ))}
    </List>
  );
}

function ExtraLinks({ links }: Pick<ProjectType, "links">) {
  if (links?.length)
    return (
      <ul className={styles.extraLinkList}>
        {links?.map((i) => (
          <li className={styles.textWrapper} key={i.url}>
            <Notebook {...IconStyles} />
            <Anchor href={i.url}>{i.title ?? i.url}</Anchor>
          </li>
        ))}
      </ul>
    );
}

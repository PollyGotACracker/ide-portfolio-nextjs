import { getPinnedRepos } from "@/apis/github";
import { PinnedRepo } from "@/types/Github";
import cardStyles from "./Card.module.css";
import styles from "./PinnedRepos.module.css";
import { cn } from "@/utils/cn";
import { HOME_HEADINGS } from "@/constants/label";
import Heading from "@/components/Heading";
import { Github } from "pixelarticons/react";
import Link from "next/link";

const { id, label } = HOME_HEADINGS.PINNED_REPOS;

export default async function PinnedRepos({
  document = false,
}: {
  document?: boolean;
}) {
  const res = await getPinnedRepos().catch((error) => {
    // 일부 정보가 누락된 PDF가 생성되지 않도록 중단
    if (document) throw error;
    return null;
  });
  return <PinnedReposUI data={res} />;
}

const IconStyles = { width: 16 };
export function PinnedReposUI({ data }: { data: PinnedRepo[] | null }) {
  return (
    <section data-id={id}>
      <Heading.H2 id={id}>{label}</Heading.H2>
      {!data && <p>저장소를 불러오지 못했습니다.</p>}
      <ul className={styles.repoList}>
        {data?.map((repo) => (
          <li key={repo.name}>
            <Link
              href={repo.url}
              target="_blank"
              rel="noopener noreferrer"
              className={cn(cardStyles.card, styles.repoCard)}
            >
              <span className={styles.repoName}>
                <Github {...IconStyles} />
                {repo.name}
              </span>
              {repo.description && (
                <p className={styles.repoDescription}>{repo.description}</p>
              )}
              {repo.primaryLanguage && (
                <span className={styles.repoLanguage}>
                  <span
                    className={styles.languageDot}
                    style={{ backgroundColor: repo.primaryLanguage.color }}
                  />
                  {repo.primaryLanguage.name}
                </span>
              )}
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

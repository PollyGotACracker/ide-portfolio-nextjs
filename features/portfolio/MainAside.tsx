import styles from "./Main.module.css";
import Link from "next/link";
import type { ProfileType } from "@/types/Data";
import type { User } from "@/types/Github";
import CONFIG from "@/constants/config";
import { Mail } from "pixelarticons/react";
import { Github } from "pixelarticons/react";
import { ExternalLink } from "pixelarticons/react";

const email = CONFIG.NEXT_PUBLIC_EMAIL;

const IconsStyles = { width: 20 };
type GithubUser = Pick<User, "login" | "html_url"> &
  Partial<Pick<User, "avatar_url">>;

export default function MainAside({
  data,
}: {
  data: GithubUser & ProfileType;
}) {
  return (
    <aside className={styles.heroSide}>
      <MetaList
        items={[
          {
            icon: <Mail {...IconsStyles} />,
            label: "Email",
            value: (
              <div className={styles.linkWrapper}>
                <span>
                  <Link
                    className={styles.link}
                    href={`mailto:${email}`}
                    prefetch={false}
                  >
                    {email}
                  </Link>
                </span>
              </div>
            ),
          },
          {
            icon: <Github {...IconsStyles} />,
            label: "Github",
            value: (
              <div className={styles.linkWrapper}>
                {data.avatar_url && (
                  <img
                    src={data.avatar_url}
                    alt={data.login}
                    width={16}
                    height={16}
                  />
                )}
                <span>
                  <Link
                    className={styles.link}
                    href={data.html_url}
                    target="_blank"
                    prefetch={false}
                  >
                    {data.login}
                  </Link>
                </span>
                <ExternalLink width={16} />
              </div>
            ),
          },
        ]}
      />
    </aside>
  );
}

type MetaItem = {
  icon: React.ReactNode;
  label: string;
  value: React.ReactNode;
};

function MetaList({ items }: { items: MetaItem[] }) {
  return (
    <dl className={styles.metaList}>
      {items.map((item) => (
        <div
          key={item.label}
          className={styles.metaListRow}
        >
          {item.icon}
          <dt className={styles.metaListLabel}>{item.label}</dt>
          <dd className={styles.metaListValue}>{item.value}</dd>
        </div>
      ))}
    </dl>
  );
}

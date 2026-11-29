import cardStyles from "./Card.module.css";
import styles from "./Experiences.module.css";
import { cn } from "@/utils/cn";
import Anchor from "@/components/Anchor";
import Heading from "@/components/Heading";
import List from "@/components/List";
import Markdown from "@/components/Markdown";
import { FILES } from "@/constants/dir";
import { HOME_HEADINGS } from "@/constants/label";
import { readLinked } from "@/utils/readFile";
import { ExperienceType } from "@/types/Data";
import { Notebook } from "pixelarticons/react";

const { id, label } = HOME_HEADINGS.EXPERIENCE;

export default async function Experiences() {
  const data = await readLinked<ExperienceType>(FILES.EXPERIENCES);
  return <ExperiencesUI data={data} />;
}

const IconStyles = { width: 16 };

function Stacks({ stacks }: Pick<ExperienceType, "stacks">) {
  if (!stacks.length) return null;
  return (
    <ul className={styles.stackList}>
      {stacks.map((i) => (
        <li className={styles.stack} key={i}>
          {i}
        </li>
      ))}
    </ul>
  );
}

function Description({ description }: Pick<ExperienceType, "description">) {
  if (!description?.length) return null;
  return (
    <List className={styles.descriptionList}>
      {description.map((detail) => (
        <li key={detail}>
          <Markdown>{detail}</Markdown>
        </li>
      ))}
    </List>
  );
}

function Links({ links }: Pick<ExperienceType, "links">) {
  if (!links?.length) return null;
  return (
    <ul className={styles.linkList}>
      {links.map((i) => (
        <li className={styles.textWrapper} key={i.url}>
          <Notebook {...IconStyles} />
          <Anchor href={i.url}>{i.title ?? i.url}</Anchor>
        </li>
      ))}
    </ul>
  );
}

export function ExperiencesUI({ data }: { data: ExperienceType[] }) {
  return (
    <section data-id={id}>
      <Heading.H2 id={id}>{label}</Heading.H2>
      <ul className={styles.list}>
        {data.map((i) => (
          <li className={styles.item} key={i.start_at}>
            <div className={cn(cardStyles.card, styles.content)}>
              <div className={cn(cardStyles.header, styles.roleWrapper)}>
                <span
                  className={styles.role}
                >{`${i.job_title} | ${i.position}`}</span>
                <span className={styles.company}>{i.company}</span>
                <span className={styles.range}>{`${i.start_at} ~ ${i?.end_at ?? ``}`}</span>
              </div>
              <div className={styles.body}>
                <div className={styles.overview}>
                  <List className={styles.responsibilityList}>
                    {i.responsibilities?.map((j) => (
                      <li key={j}>
                        <Markdown>{j}</Markdown>
                      </li>
                    ))}
                  </List>
                  <Stacks stacks={i.stacks} />
                </div>
                <div className={styles.details}>
                  <Description description={i.description} />
                </div>
              </div>
              <Links links={i.links} />
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}

import cardStyles from "./Card.module.css";
import styles from "./Trainings.module.css";
import { cn } from "@/utils/cn";
import Anchor from "@/components/Anchor";
import Heading from "@/components/Heading";
import List from "@/components/List";
import Markdown from "@/components/Markdown";
import { FILES } from "@/constants/dir";
import { HOME_HEADINGS } from "@/constants/label";
import { readLinked } from "@/utils/readFile";
import { TrainingType } from "@/types/Data";
import { Notebook } from "pixelarticons/react";

const { id, label } = HOME_HEADINGS.TRAINING;

const IconStyles = { width: 16 };
export default async function Trainings() {
  const data = await readLinked<TrainingType>(FILES.TRAININGS);
  return <TrainingsUI data={data} />;
}

function Links({ links }: Pick<TrainingType, "links">) {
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

export function TrainingsUI({ data }: { data: TrainingType[] }) {
  return (
    <section data-id={id}>
      <Heading.H2 id={id}>{label}</Heading.H2>
      <ul className={styles.list}>
        {data.map((i) => (
          <li className={styles.item} key={i.start_at}>
            <div className={cn(cardStyles.card, styles.content)}>
              <div className={cn(cardStyles.header, styles.nameWrapper)}>
                <span className={styles.name}>{i.name}</span>
                <span className={styles.institution}>{i.institution}</span>
                <span className={styles.range}>{`${i.start_at} ~ ${i?.end_at ?? ``}`}</span>
              </div>
              {i?.description && (
                <List className={styles.descList}>
                  {i?.description?.map((j) => (
                    <li key={j}>
                      <Markdown>{j}</Markdown>
                    </li>
                  ))}
                </List>
              )}
              <Links links={i?.links} />
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}

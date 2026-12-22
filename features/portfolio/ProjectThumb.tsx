import cardStyles from "./Card.module.css";
import styles from "./ProjectThumb.module.css";
import { cn } from "@/utils/cn";
import Link from "next/link";
import ImageBox from "@/components/ImageBox";
import ProjectTypeTag from "@/components/ProjectTypeTag";
import { PATHS, TOY_QUERY } from "@/constants/path";
import { ProjectTypeValue } from "@/types/Data";

interface ProjectThumbProps {
  title: string;
  id: string | number;
  image?: string;
  type: ProjectTypeValue;
}

export default function ProjectThumb({
  title,
  id,
  image,
  type,
}: ProjectThumbProps) {
  return (
    <Link
      href={`${PATHS.PROJECTS}/${id}${TOY_QUERY}`}
      prefetch={false}
      scroll={false}
      className={cn(cardStyles.card, styles.thumb)}
    >
      <div className={styles.image}>
        {image && <ImageBox src={image} alt={title} isLink={false} />}
      </div>
      <div className={styles.footer}>
        <span className={styles.title}>{title}</span>
        <ProjectTypeTag type={type} />
      </div>
    </Link>
  );
}

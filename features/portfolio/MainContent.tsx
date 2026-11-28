import styles from "./Main.module.css";
import CONFIG from "@/constants/config";
import { SiHtml5 } from "react-icons/si";
import { SiCss } from "react-icons/si";
import { SiJavascript } from "react-icons/si";
import { SiTypescript } from "react-icons/si";
import { SiReact } from "react-icons/si";
import { RiNextjsFill } from "react-icons/ri";
import { SiAxios } from "react-icons/si";
import { SiReactquery } from "react-icons/si";
import { SiMockserviceworker } from "react-icons/si";
import { SiJest } from "react-icons/si";
import { ProfileType } from "@/types/Data";

const nameAlt = CONFIG.NEXT_PUBLIC_NAME_ALT;

export default function MainContent({ data }: { data: ProfileType }) {
  return (
    <div className={styles.heroContent}>
      <div className={styles.heroEyebrow}>Frontend Developer</div>
      <h1 className={styles.heroName}>
        {nameAlt}
        <span className={styles.cursor} aria-hidden="true">
          _
        </span>
      </h1>
      <h2 className={styles.skillsTitle}>TECH STACK</h2>
      <ul className={styles.skillIcons}>
        {data.skills.map((skill) => (
          <li key={skill} className={styles.skillIcon} data-skill={skill}>
            <span aria-hidden="true">{iconMap[skill]}</span>
            <span className={styles.skillName}>{skill}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

const iconMap: Record<string, React.ReactNode> = {
  HTML: <SiHtml5 />,
  CSS: <SiCss />,
  JavaScript: <SiJavascript />,
  TypeScript: <SiTypescript />,
  React: <SiReact />,
  "Next.js": (
    <RiNextjsFill size={20} style={{ transform: "translate(-1.8px,-1.8px)" }} />
  ),
  Axios: <SiAxios />,
  "React-Query": <SiReactquery />,
  MSW: <SiMockserviceworker />,
  Jest: <SiJest />,
};

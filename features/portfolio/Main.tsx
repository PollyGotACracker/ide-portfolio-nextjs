import styles from "./Main.module.css";
import { getUser } from "@/apis/github";
import type { ProfileType } from "@/types/Data";
import MainContent from "./MainContent";
import MainAside from "./MainAside";
import MainScroller from "./MainScroller";
import PixelScene from "@/components/PixelScene";
import Polly from "@/components/Polly";
import { readJson } from "@/utils/readFile";
import { FILES } from "@/constants/dir";
import { cn } from "@/utils/cn";
import CONFIG from "@/constants/config";

const FALLBACK_USER = {
  login: CONFIG.GITHUB_USERNAME,
  html_url: `https://github.com/${CONFIG.GITHUB_USERNAME}`,
};

export default async function Main({
  scroller = true,
  document = false,
}: {
  scroller?: boolean;
  document?: boolean;
}) {
  const [user, profile] = await Promise.all([
    getUser().catch((error) => {
      // 일부 정보가 누락된 PDF가 생성되지 않도록 중단
      if (document) throw error;
      return FALLBACK_USER;
    }),
    readJson<ProfileType>(FILES.PROFILE),
  ]);

  return (
    <section
      data-id="main"
      id="main"
      className={cn(styles.section, document && styles.document)}
    >
      {!document && <PixelScene />}
      <div className={styles.profileWindow}>
        <div className={styles.windowTitle} aria-hidden="true">
          <span>PROFILE</span>
          <span>▪ ▪ ▪</span>
        </div>
        <MainContent data={profile} />
        <MainAside data={{ ...user, ...profile }} />
        {!document && <Polly />}
      </div>
      {scroller && <MainScroller />}
    </section>
  );
}

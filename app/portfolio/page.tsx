import { notFound } from "next/navigation";
import { headers } from "next/headers";
import styles from "./page.module.css";
import PortfolioDocument from "@/features/portfolio/PortfolioDocument";

export default async function Portfolio() {
  // pdf 생성용 페이지이므로 직접 접근 차단
  const headersList = await headers();
  const bypassToken = headersList.get("x-build-id");
  const secret = process.env.BUILD_BYPASS_TOKEN;
  if (!bypassToken || bypassToken !== secret) {
    return notFound();
  }

  return (
    <main className={styles.printPage} data-portfolio-document>
      <PortfolioDocument />
    </main>
  );
}

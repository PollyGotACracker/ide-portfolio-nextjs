import styles from "./Status.module.css";
import StatusScene from "./StatusScene";

/** 배경 장면이 비치는 상태 안내 창. children은 버튼 */
export default function Status({
  status,
  message,
  children,
}: {
  status: number;
  message: string;
  children: React.ReactNode;
}) {
  return (
    <section className={styles.section}>
      <StatusScene status={status} />
      <div className={styles.window}>
        <div className={styles.windowTitle} aria-hidden="true">
          <span>ERROR</span>
          <span>▪ ▪ ▪</span>
        </div>
        <div className={styles.content}>
          <h1 className={styles.statusCode}>{status}</h1>
          <p className={styles.statusDesc}>{SUB_TEXTS[status] ?? "Error"}</p>
          <p>{message}</p>
          <div className={styles.buttonBox}>{children}</div>
        </div>
      </div>
    </section>
  );
}

const SUB_TEXTS: Partial<Record<number, string>> = {
  400: "Bad Request",
  401: "Unauthorized",
  403: "Forbidden",
  404: "Not Found",
  405: "Method Not Allowed",
  408: "Request Timeout",
  500: "Internal Server Error",
  502: "Bad Gateway",
  503: "Service Unavailable",
  504: "Gateway Timeout",
};

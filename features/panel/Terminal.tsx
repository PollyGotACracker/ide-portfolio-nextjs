"use client";

import styles from "./Terminal.module.css";
import { useEffect, useRef, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import dynamic from "next/dynamic";
import Link from "next/link";
import { Log } from "@/types/Terminal";
import { usePanel } from "@/providers/PanelProvider";
import { checkWindows } from "@/utils/checker";
import terminal from "@/utils/terminal";
import { getDisplayPath } from "@/utils/getPath";
import { selectSearchResult } from "@/utils/search";
import { cn } from "@/utils/cn";

const DynamicPromptText = dynamic(() => Promise.resolve(PromptText), {
  ssr: false,
  loading: () => <p className={styles.prompt} />,
});

export default function Terminal() {
  const router = useRouter();
  const pathname = usePathname();
  const { showBottom } = usePanel();
  const isWindows = checkWindows();
  const terminalRef = useRef<HTMLDivElement>(null);
  const commandRef = useRef<HTMLInputElement>(null);
  const [logs, setLogs] = useState<Log[][]>([]);

  useEffect(() => {
    terminal.create({ setLogs, router });
  }, [setLogs, router]);

  useEffect(() => {
    if (terminalRef.current) {
      terminalRef.current.scrollTo({
        top: terminalRef.current.scrollHeight,
        behavior: "smooth",
      });
    }
  }, [logs]);

  // 하단 패널은 숨긴 상태로 유지되므로 표시될 때마다 입력창에 포커스
  // 터치 기기는 가상 키보드가 패널을 가리므로 제외
  useEffect(() => {
    if (showBottom !== true) return;
    if (window.matchMedia("(pointer: coarse)").matches) return;
    commandRef.current?.focus({ preventScroll: true });
  }, [showBottom]);

  async function handleEnter(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Enter") {
      const req = e.currentTarget.value;
      if (!req || e.nativeEvent.isComposing) return;

      const input = terminal.insertInput({ text: req, path: pathname });
      e.currentTarget.value = "";
      const res = await terminal.exec(req);
      if (res) terminal.insertOutput(input, res);
    }
    if (e.key === "ArrowUp") {
      const value = terminal.prevCmd;
      if (value !== undefined) {
        e.currentTarget.value = value;
      }
    }
    if (e.key === "ArrowDown") {
      const value = terminal.nextCmd;
      if (value !== undefined) {
        e.currentTarget.value = value;
      }
    }
  }
  return (
    <div
      className={cn(styles.terminal, "scrollbar")}
      ref={terminalRef}
    >
      <Logs logs={logs} isWindows={isWindows} />
      <DynamicPromptText path={pathname} isWindows={isWindows} />
      <label className={styles.input} htmlFor="command">
        <input
          className={styles.command}
          ref={commandRef}
          id="command"
          name="command"
          onKeyDown={handleEnter}
          autoComplete="off"
          spellCheck="false"
        />
      </label>
    </div>
  );
}

function Logs({
  logs,
  isWindows,
}: {
  logs: Log[][];
  isWindows: boolean | undefined;
}) {
  return (
    <ul className={styles.logs}>
      {logs.length > 0 &&
        logs.map((log) => (
          <li className={styles.item} key={log[0].id}>
            <DynamicPromptText path={log[0].path} isWindows={isWindows} />
            {log.map((sublog, index) => (
              <LogText
                key={sublog.id + index}
                type={sublog.type}
                text={sublog.text}
                url={sublog.url}
                options={sublog.options}
              />
            ))}
          </li>
        ))}
    </ul>
  );
}

function PromptText({
  path,
  isWindows,
}: {
  path: string;
  isWindows: boolean | undefined;
}) {
  const displayPath = path === "/" ? "~" : `~${getDisplayPath(path)}`;
  return (
    <p className={styles.prompt}>
      <span className={styles.user}>portfolio@guest</span>
      {isWindows && <span className={styles.os}>MINGW64</span>}
      <span className={styles.path}>{displayPath}</span>
      <span className={styles.branch}>(master)</span>
    </p>
  );
}

function LogText({
  type,
  text,
  url,
  options,
}: Pick<Log, "type" | "text" | "url" | "options">) {
  if (!url || !options) return <p className={styles[type]}>{text}</p>;
  const split = text.indexOf(": ");
  return (
    <p className={styles[type]}>
      <Link
        href={url}
        scroll={url.includes("#")}
        prefetch={false}
        onNavigate={(e) => selectSearchResult(options, url, e)}
      >
        {text.slice(0, split)}
      </Link>
      {text.slice(split)}
    </p>
  );
}

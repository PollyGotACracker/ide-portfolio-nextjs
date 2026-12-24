/**
 * 개발 서버를 실행하고, 같은 서버에서 개발용 PDF와 검색 인덱스 생성
 * 생성에 실패해도 개발 서버는 계속 실행
 */

import { spawn } from "node:child_process";
import { once } from "node:events";

const PORT = process.env.PORT ?? "3000";
const DEV_SERVER_URL = `http://localhost:${PORT}`;

const isReady = () =>
  fetch(DEV_SERVER_URL).then(
    () => true,
    () => false,
  );
// 포트를 다른 서버가 사용 중이면 그 서버의 화면으로 파일을 생성하지 않도록 제외
const isPortUsed = await isReady();

const server = spawn(
  process.execPath,
  ["node_modules/next/dist/bin/next", "dev", "--webpack", "-p", PORT],
  { stdio: "inherit" },
);
server.on("exit", (code) => process.exit(code ?? 1));

if (!isPortUsed) {
  while (!(await isReady())) await new Promise((r) => setTimeout(r, 1000));

  for (const script of ["generatePdf", "generateSearch"]) {
    const child = spawn(process.execPath, [`scripts/${script}.mjs`, "--dev"], {
      stdio: "inherit",
      env: { ...process.env, DEV_SERVER_URL },
    });
    const [code] = await once(child, "exit");
    if (code) console.error(`${script} failed (exit ${code})`);
  }
}

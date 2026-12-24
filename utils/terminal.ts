import { parseGrepArgs, search, setSearchOptions } from "./search";
import { Dispatch, SetStateAction } from "react";
import { Log } from "../types/Terminal";
import { useRouter } from "next/navigation";
import { PATHS, portfolioPdfPath } from "@/constants/path";
import CONFIG from "@/constants/config";
import { TERMINAL_CD_MAP, TERMINAL_LS_NAMES } from "@/constants/label";

type SetLogs = Dispatch<SetStateAction<Log[][]>>;
type Router = ReturnType<typeof useRouter>;
type CreateLogParams = Omit<Log, "id">;
type Output = string | Pick<Log, "text" | "url" | "options">[];
interface CreateMethodsParams {
  setLogs: SetLogs;
  router: Router;
}

export class CreateTerminal {
  private inputs: string[] = [];
  private setLogs!: SetLogs;
  private router!: Router;

  private id: number = 0;
  private cmdIndex = -1;

  create({ setLogs, router }: CreateMethodsParams) {
    this.setLogs = setLogs;
    this.router = router;
  }

  private get methods() {
    const { router, setLogs, downloadFile } = this;
    return {
      help() {
        return [
          `Available commands:`,
          `   about           Print profile`,
          `   echo <text>     Print text`,
          `   ls              List pages`,
          `   cd <page>       Navigate to page`,
          `   grep [-iwEF] <keyword>`,
          `                   Search contents`,
          `   wget <file>     Download pdf file`,
          `       portfolio`,
          `   clear           Clear terminal`,
        ].join("\n");
      },
      about() {
        return [
          `> ${CONFIG.NICKNAME}'s Portfolio v2.0`,
          `> Frontend Developer`,
          `> Contact: ${CONFIG.NEXT_PUBLIC_EMAIL}`,
        ].join("\n");
      },
      echo(value: string) {
        return value;
      },
      ls() {
        return TERMINAL_LS_NAMES.join("  ");
      },
      cd(value: string) {
        if (!value) {
          return router.push(`/`);
        }

        const headingId = TERMINAL_CD_MAP.get(value);
        if (headingId) {
          return router.push(headingId);
        }

        switch (value) {
          case ".":
            return;
          case "":
          case "~":
          case "~/":
          case "..":
          case PATHS.HOME:
            return router.push(PATHS.HOME);
          default:
            return `bash: cd: ${value}: No such page`;
        }
      },
      async grep(value: string) {
        const parsed = parseGrepArgs(value);
        if ("error" in parsed)
          return `${parsed.error}\nUsage: grep [-iwEF] <keyword>`;
        const { options } = parsed;
        if (!options.query) return "Usage: grep [-iwEF] <keyword>";
        try {
          const pages = await search(options);
          setSearchOptions(options);
          const lines = pages.flatMap(({ href, matches }) =>
            matches.map(({ text, url }) => ({
              text: `${decodeURI(href)}: ${text}`,
              url,
              options,
            })),
          );
          return lines.length ? lines : "No results";
        } catch (error) {
          if (error instanceof SyntaxError)
            return `grep: Invalid regular expression: ${error.message}`;
          return "grep: Search failed. Run grep again to retry.";
        }
      },
      wget(filename: string) {
        switch (filename) {
          case "portfolio":
            return downloadFile(
              portfolioPdfPath(process.env.NODE_ENV === "development"),
              `${filename}.pdf`,
            );
          default:
            return `bash: wget: ${filename}: No such file`;
        }
      },
      clear() {
        setLogs([]);
      },
    };
  }

  private alias: Record<string, string> = {};

  private createLog({ type, text, path, url, options }: CreateLogParams) {
    const log: Log = {
      id: this.id,
      type,
      text,
      path,
      url,
      options,
    };
    this.id++;
    return log;
  }

  private downloadFile(path: string, filename: string) {
    const link = document.createElement("a");
    link.href = path;
    link.download = filename;
    link.click();
  }

  exec(name: string): Output | void | Promise<Output | void> {
    const [cmd, ...rest] = name.split(" ");
    const args = rest.join(" ");
    const key = this.alias[cmd] ?? cmd;
    if (!(key in this.methods)) {
      return `bash: ${key}: command not found\nType 'help' to see available commands`;
    }
    return this.methods[key as keyof typeof this.methods](args);
  }

  insertInput({ text, path }: Pick<CreateLogParams, "text" | "path">) {
    this.cmdIndex = this.inputs.push(text);
    const item = this.createLog({ type: "input", text, path });
    this.setLogs((prev) => [...prev, [item]]);
    return item;
  }

  insertOutput(input: Log, output: Output) {
    const lines = typeof output === "string" ? [{ text: output }] : output;
    const items = lines.map((line) =>
      this.createLog({ type: "output", ...line, path: input.path }),
    );
    this.setLogs((prev) =>
      prev.map((group) =>
        group[0].id === input.id ? [...group, ...items] : group,
      ),
    );
  }

  get prevCmd() {
    if (this.inputs.length === 0 || this.cmdIndex === 0) return;
    this.cmdIndex--;
    return this.inputs[this.cmdIndex];
  }

  get nextCmd() {
    if (this.inputs.length === 0 || this.cmdIndex === this.inputs.length)
      return;
    this.cmdIndex++;
    const req = this.inputs?.[this.cmdIndex];
    return req ?? "";
  }
}

const terminal = new CreateTerminal();
export default terminal;

"use client";

import { Fragment, useRef, useState } from "react";
import Link from "next/link";
import Details from "@/components/Details";
import { usePanel } from "@/providers/PanelProvider";
import {
  search,
  selectSearchResult,
  setSearchOptions,
  type SearchOptions,
} from "@/utils/search";
import { cn } from "@/utils/cn";
import styles from "./Search.module.css";

const LEAD = 10;
const TOGGLES = [
  { key: "caseSensitive", label: "Aa", title: "Match Case" },
  { key: "wholeWord", label: "ab", title: "Match Whole Word" },
  { key: "regex", label: ".*", title: "Use Regular Expression" },
] as const;
type Flags = Pick<Required<SearchOptions>, (typeof TOGGLES)[number]["key"]>;

export default function Search() {
  const { closeMobileSide } = usePanel();
  const request = useRef(0);
  const [query, setQuery] = useState("");
  const [flags, setFlags] = useState<Flags>({
    caseSensitive: false,
    wholeWord: false,
    regex: false,
  });
  const [status, setStatus] = useState("");
  const [results, setResults] = useState<Awaited<ReturnType<typeof search>>>(
    [],
  );

  async function run(value: string, next: Flags) {
    const id = ++request.current;
    const options = { query: value, ...next };
    setResults([]);
    setStatus(value.trim() ? "Searching…" : "");
    if (!value.trim()) return setSearchOptions(null);
    try {
      const pages = await search(options, { groupModals: true });
      if (id !== request.current) return;
      setSearchOptions(options);
      setResults(pages);
      setStatus(pages.length ? "" : "No results");
    } catch (error) {
      if (id !== request.current) return;
      setSearchOptions(null);
      setStatus(
        error instanceof SyntaxError
          ? error.message
          : "Search failed. Press Enter to retry.",
      );
    }
  }

  return (
    <Details title="search" showScrollbar>
      <form
        className={styles.inputWrapper}
        onSubmit={(event) => {
          event.preventDefault();
          run(query, flags);
        }}
      >
        <div className={styles.field}>
          <input
            type="search"
            name="query"
            aria-label="Search pages"
            placeholder="Search"
            className={styles.keyword}
            value={query}
            onChange={(event) => {
              setQuery(event.currentTarget.value);
              run(event.currentTarget.value, flags);
            }}
          />
          {TOGGLES.map(({ key, label, title }) => (
            <button
              key={key}
              type="button"
              title={title}
              aria-label={title}
              aria-pressed={flags[key]}
              className={styles.toggle}
              onClick={() => {
                const next = { ...flags, [key]: !flags[key] };
                setFlags(next);
                run(query, next);
              }}
            >
              {label}
            </button>
          ))}
        </div>
        <p
          role="status"
          className={cn(status.startsWith("Invalid") && styles.error)}
        >
          {status ||
            (results.length === 1
              ? "1 page"
              : results.length
                ? `${results.length} pages`
                : "")}
        </p>
      </form>
      {results.map(({ href, title, count, matches }) => (
        <Details
          key={href}
          showTransition={false}
          className={styles.group}
          title={
            <>
              <span className={styles.groupTitle}>{title}</span>
              <small className={styles.groupPath}>{href}</small>
              <span className={styles.badge}>{count}</span>
            </>
          }
        >
          {matches.map(({ text, ranges, url }, i) => {
            const from = Math.max(0, ranges[0].start - LEAD);
            return (
              <Link
                key={i}
                href={url}
                scroll={url.includes("#")}
                onNavigate={() => selectSearchResult({ query, ...flags }, url)}
                prefetch={false}
                onClick={() => closeMobileSide()}
                className={styles.match}
              >
                {from > 0 && "…"}
                {ranges.map(({ start, end }, j) => (
                  <Fragment key={start}>
                    {text.slice(j ? ranges[j - 1].end : from, start)}
                    <mark>{text.slice(start, end)}</mark>
                  </Fragment>
                ))}
                {text.slice(ranges.at(-1)!.end)}
              </Link>
            );
          })}
        </Details>
      ))}
    </Details>
  );
}

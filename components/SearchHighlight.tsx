"use client";

import { useEffect, useSyncExternalStore } from "react";
import { usePathname } from "next/navigation";
import { PATHS } from "@/constants/path";
import { searchContent } from "@/utils/searchContent";
import {
  consumeSearchNavigation,
  createPattern,
  getSearchOptions,
  subscribeSearchOptions,
} from "@/utils/search";

const NAME = "search-match";

export default function SearchHighlight() {
  const options = useSyncExternalStore(
    subscribeSearchOptions,
    getSearchOptions,
    () => null,
  );
  const pathname = usePathname();

  useEffect(() => {
    const main = document.querySelector("main");
    if (!main) return;
    const clear = () => void CSS.highlights?.delete(NAME);
    if (!options) return clear();
    let pattern: RegExp;
    try {
      pattern = createPattern(options);
    } catch {
      return clear();
    }

    const apply = () => {
      const root = location.pathname.startsWith(PATHS.PROJECTS + "/")
        ? (document.querySelector("[data-search-project][role=dialog]") ??
          main.querySelector(":scope > [data-search-project]"))
        : main;
      if (!root) return clear();
      observer.observe(root, {
        childList: true,
        subtree: true,
        characterData: true,
      });
      const { ranges } = searchContent(root, pattern);
      if (CSS.highlights) CSS.highlights.set(NAME, new Highlight(...ranges));
      if (
        ranges.length &&
        consumeSearchNavigation(
          location.pathname + location.search + location.hash,
        )
      ) {
        ranges[0].startContainer.parentElement?.scrollIntoView({
          block: "center",
        });
      }
    };
    const observer = new MutationObserver(apply);
    observer.observe(document.body, { childList: true });
    observer.observe(main, { childList: true, subtree: true });
    apply();
    return () => {
      observer.disconnect();
      clear();
    };
  }, [options, pathname]);

  return (
    <style>{`::highlight(${NAME}) {
  background-color: color-mix(in srgb, var(--primary-light) 40%, transparent);
  color: inherit;
}`}</style>
  );
}

"use client";

import { createContext, useContext, useState } from "react";
import useObserver from "@/hooks/useObserver";
import { getFirstPath, getLastPathId } from "@/utils/getPath";
import { usePathname } from "next/navigation";

interface ActvieIdContextType {
  activeId: string | null;
  parentPath: string;
  lastPathId: string;
  pathname: string;
  /** 상태 화면 번호. 일반 페이지에서는 빈 문자열 */
  status: "" | "404" | "500";
  setHasError: (hasError: boolean) => void;
}

const ActiveIdContext = createContext<ActvieIdContextType | null>(null);

export function useActiveId() {
  const DEFAULT_STATE: ActvieIdContextType = {
    activeId: null,
    parentPath: "",
    lastPathId: "",
    pathname: "",
    status: "404",
    setHasError: () => {},
  };
  return useContext(ActiveIdContext) ?? DEFAULT_STATE;
}

export default function ActiveIdProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const [hasError, setHasError] = useState(false);
  const parentPath = getFirstPath(pathname);
  const lastPathId = getLastPathId(pathname);
  const activeSectionId = useObserver("main section[data-id]");
  const activeId = activeSectionId ?? lastPathId;
  const status = hasError ? "500" : "";

  return (
    <ActiveIdContext.Provider
      value={{
        parentPath,
        lastPathId,
        activeId,
        pathname,
        status,
        setHasError,
      }}
    >
      {children}
    </ActiveIdContext.Provider>
  );
}

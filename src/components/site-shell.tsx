"use client";

import {
  createContext,
  useEffect,
  ReactNode,
  useContext,
  useMemo,
  useRef,
  useState,
} from "react";
import { usePathname } from "next/navigation";
import UnlockNavbar from "./unlock-navbar";

type UnlockContextType = {
  isUnlocked: boolean;
  unlockSite: () => void;
  lockSite: () => void;
};

const UnlockContext = createContext<UnlockContextType | null>(null);

export function useUnlock() {
  const context = useContext(UnlockContext);

  if (!context) {
    throw new Error("useUnlock must be used inside SiteShell");
  }

  return context;
}

export default function SiteShell({ children, initialUnlocked }: { children: ReactNode; initialUnlocked: boolean }) {
  const pathname = usePathname();
  const [isUnlocked, setIsUnlocked] = useState(initialUnlocked && pathname !== "/");
  const previousPathname = useRef(pathname);
  const isInitialRender = useRef(true);

  useEffect(() => {
    const wasInitialRender = isInitialRender.current;
    const returnedHome = previousPathname.current !== pathname && pathname === "/";
    previousPathname.current = pathname;
    isInitialRender.current = false;

    const shouldClearSession = pathname === "/" && (
      (wasInitialRender && initialUnlocked) || (returnedHome && isUnlocked)
    );
    if (!shouldClearSession) return;

    let isCurrent = true;
    void fetch("/api/login", { method: "DELETE" })
      .then((response) => {
        if (response.ok && isCurrent) setIsUnlocked(false);
      })
      .catch(() => undefined);

    return () => {
      isCurrent = false;
    };
  }, [initialUnlocked, isUnlocked, pathname]);

  const value = useMemo(
    () => ({
      isUnlocked,
      unlockSite: () => setIsUnlocked(true),
      lockSite: () => setIsUnlocked(false),
    }),
    [isUnlocked],
  );

  return (
    <UnlockContext.Provider value={value}>
      <UnlockNavbar isUnlocked={isUnlocked} onLock={value.lockSite} />
      {children}
    </UnlockContext.Provider>
  );
}


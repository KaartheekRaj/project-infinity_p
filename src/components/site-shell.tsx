"use client";

import {
  createContext,
  ReactNode,
  useContext,
  useMemo,
  useState,
} from "react";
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

export default function SiteShell({ children }: { children: ReactNode }) {
  const [isUnlocked, setIsUnlocked] = useState(false);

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
      <UnlockNavbar isUnlocked={isUnlocked} />
      {children}
    </UnlockContext.Provider>
  );
}


"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import InfinityLogo from "@/components/infinity-logo";

type UnlockNavbarProps = {
  isUnlocked: boolean;
  onLock: () => void;
};

const navItems = [
  { label: "Story", href: "/story" },
  { label: "Her Life", href: "/her-life" },
  { label: "My Life", href: "/my-life" },
  { label: "InstaChat", href: "/conversations" },
  { label: "Letters", href: "/letters" },
  { label: "Future", href: "/future" },
  { label: "People", href: "/people" },
] as const;

export default function UnlockNavbar({ isUnlocked, onLock }: UnlockNavbarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [isLocking, setIsLocking] = useState(false);
  const [lockError, setLockError] = useState("");

  async function lockSite() {
    if (isLocking) return;
    setIsLocking(true);
    setLockError("");
    try {
      const response = await fetch("/api/login", { method: "DELETE" });
      if (!response.ok) throw new Error("The session could not be closed.");
      onLock();
      router.replace("/");
      router.refresh();
    } catch {
      setLockError("Could not lock the private pages. Try again.");
    } finally {
      setIsLocking(false);
    }
  }

  return (
    <header className="unlock-nav-shell">
      <nav className="unlock-nav">
        <Link href="/" className="brand-link" aria-label="PK Infinity home">
          <InfinityLogo />
        </Link>

        {isUnlocked ? (
          <>
            <div className="nav-links">
              {navItems.map((item) => (
                <Link key={item.href} href={item.href} className={`nav-link${pathname === item.href ? " nav-link--active" : ""}`} aria-current={pathname === item.href ? "page" : undefined}>
                  {item.label}
                </Link>
              ))}
              <button type="button" className="nav-link nav-lock-button" onClick={lockSite} disabled={isLocking}>
                {isLocking ? "Locking…" : "Lock"}
              </button>
            </div>
            {lockError ? <p className="nav-lock-error" role="alert">{lockError}</p> : null}
          </>
        ) : null}
      </nav>
    </header>
  );
}

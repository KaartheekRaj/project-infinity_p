"use client";

import Link from "next/link";

type UnlockNavbarProps = {
  isUnlocked: boolean;
};

const navItems = [
  { label: "Story", href: "/story" },
  { label: "Her Life", href: "/her-life" },
  { label: "My Life", href: "/my-life" },
  { label: "Our Story", href: "/our-story" },
  { label: "InstaChat", href: "/conversations" },
  { label: "Letters", href: "/letters" },
  { label: "Future", href: "/future" },
  { label: "People", href: "/people" },
  { label: "Ideas Preview", href: "/ideas" },
] as const;

export default function UnlockNavbar({ isUnlocked }: UnlockNavbarProps) {
  return (
    <header className="unlock-nav-shell">
      <nav className="unlock-nav">
        <Link href="/" className="brand-link">
          ∞ Project Infinity
        </Link>

        {isUnlocked ? (
          <div className="nav-links">
            {navItems.map((item) => (
              <Link key={item.href} href={item.href} className="nav-link">
                {item.label}
              </Link>
            ))}
          </div>
        ) : null}
      </nav>
    </header>
  );
}

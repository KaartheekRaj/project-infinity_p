import Link from "next/link";
import InfinityLogo from "@/components/infinity-logo";

const items = [
  ["Story", "/story"],
  ["Her Life", "/her-life"],
  ["My Life", "/my-life"],
  ["Conversations", "/conversations"],
  ["Letters", "/letters"],
  ["Future", "/future"],
  ["People", "/people"],
] as const;

export function NavShell() {
  return (
    <nav className="sticky top-0 z-30 border-b border-white/10 bg-[#090510]/80 backdrop-blur-xl">
      <div className="mx-auto flex max-w-6xl flex-wrap gap-3 px-5 py-4 text-sm text-white/75">
        <Link href="/" className="mr-4 font-semibold text-pink-100" aria-label="PK Infinity home"><InfinityLogo /></Link>
        {items.map(([label, href]) => (
          <Link key={href} href={href} className="transition hover:text-pink-200">
            {label}
          </Link>
        ))}
      </div>
    </nav>
  );
}

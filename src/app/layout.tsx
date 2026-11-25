import "./globals.css";
import "./journey-transitions.css";
import type { Metadata } from "next";
import SiteShell from "@/components/site-shell";
import { hasPrivateSession } from "@/lib/private-session";

export const metadata: Metadata = {
  title: "Project Infinity",
  description: "A cinematic memory platform for Bangaram",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const initialUnlocked = await hasPrivateSession();

  return (
    <html lang="en">
      <body>
        <SiteShell initialUnlocked={initialUnlocked}>{children}</SiteShell>
      </body>
    </html>
  );
}


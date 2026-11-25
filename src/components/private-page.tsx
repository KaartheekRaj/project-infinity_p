import type { ReactNode } from "react";
import { redirect } from "next/navigation";
import { hasPrivateSession } from "@/lib/private-session";

export default async function PrivatePage({ children }: { children: ReactNode }) {
  if (!(await hasPrivateSession())) redirect("/");
  return children;
}

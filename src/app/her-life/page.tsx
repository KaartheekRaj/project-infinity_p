import { HerLifeView } from "@/components/her-life-view";
import { herLifeVideos } from "@/lib/her-life-videos";
import { hasPrivateSession } from "@/lib/private-session";
import { redirect } from "next/navigation";

export const dynamic = "force-dynamic";

export default async function HerLifePage() {
  if (!(await hasPrivateSession())) redirect("/");
  return <HerLifeView videos={herLifeVideos} />;
}

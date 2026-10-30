import { redirect } from "next/navigation";
import PrivateChatArchive from "@/components/private-chat-archive";
import { hasPrivateSession } from "@/lib/private-session";

export const dynamic = "force-dynamic";

export default async function ConversationsPage() {
  if (!(await hasPrivateSession())) redirect("/");
  return <PrivateChatArchive />;
}

import { redirect } from "next/navigation";
import InstaChatPasswordGate from "@/components/instachat-password-gate";
import { hasPrivateSession } from "@/lib/private-session";

export const dynamic = "force-dynamic";

export default async function ConversationsPage() {
  if (!(await hasPrivateSession())) redirect("/");
  return <InstaChatPasswordGate />;
}

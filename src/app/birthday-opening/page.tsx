import { redirect } from "next/navigation";
import BirthdayOpening from "@/components/birthday-opening";
import { CINEMATIC_INTRO_ENABLED } from "@/lib/cinematic-settings";
import { isConfiguredBirthday } from "@/lib/birthday-settings";
import { hasPrivateSession } from "@/lib/private-session";

export const dynamic = "force-dynamic";

export default async function BirthdayOpeningPage() {
  if (!(await hasPrivateSession())) redirect("/");
  if (!isConfiguredBirthday()) redirect(CINEMATIC_INTRO_ENABLED ? "/opening" : "/story");

  return <BirthdayOpening />;
}

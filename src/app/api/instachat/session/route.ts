import { NextResponse } from "next/server";
import { hasPrivateSession } from "@/lib/private-session";
import { clearInstaChatSession, createInstaChatSession, instaChatPasswordMatches } from "@/lib/instachat-session";

export const runtime = "nodejs";

export async function POST(request: Request) {
  if (!(await hasPrivateSession())) {
    return NextResponse.json({ error: "Open the private universe first." }, { status: 401 });
  }

  let body: { action?: unknown; password?: unknown };
  try {
    body = await request.json() as { action?: unknown; password?: unknown };
  } catch {
    return NextResponse.json({ error: "Please try again." }, { status: 400 });
  }

  if (body.action === "lock") {
    await clearInstaChatSession();
    return NextResponse.json({ ok: true }, { headers: { "Cache-Control": "no-store" } });
  }

  if (body.action !== "unlock" || typeof body.password !== "string" || !body.password) {
    return NextResponse.json({ error: "Enter the InstaChat password." }, { status: 400 });
  }

  try {
    if (!instaChatPasswordMatches(body.password)) {
      return NextResponse.json({ error: "That password did not unlock InstaChat." }, { status: 401 });
    }
    await createInstaChatSession();
    return NextResponse.json({ ok: true }, { headers: { "Cache-Control": "no-store" } });
  } catch {
    return NextResponse.json({ error: "The InstaChat password is not configured yet." }, { status: 503 });
  }
}

import { NextResponse } from "next/server";
import { hasPrivateSession } from "@/lib/private-session";
import { readProposalResponse, saveProposalResponse, type ProposalChoice } from "@/lib/private-proposal-response";

export const runtime = "nodejs";

export async function GET() {
  if (!(await hasPrivateSession())) {
    return NextResponse.json({ error: "Open the private universe first." }, { status: 401 });
  }

  try {
    const response = await readProposalResponse();
    return NextResponse.json({ response }, { headers: { "Cache-Control": "private, no-store" } });
  } catch {
    return NextResponse.json({ error: "The saved response could not be checked right now." }, { status: 503 });
  }
}

export async function POST(request: Request) {
  if (!(await hasPrivateSession())) {
    return NextResponse.json({ error: "Open the private universe first." }, { status: 401 });
  }

  let body: { choice?: unknown };
  try {
    body = await request.json() as { choice?: unknown };
  } catch {
    return NextResponse.json({ error: "Choose one of the available responses." }, { status: 400 });
  }

  if (body.choice !== "yes" && body.choice !== "time") {
    return NextResponse.json({ error: "Choose one of the available responses." }, { status: 400 });
  }

  try {
    const response = await saveProposalResponse(body.choice as ProposalChoice);
    return NextResponse.json({ ok: true, response }, { status: 201, headers: { "Cache-Control": "private, no-store" } });
  } catch {
    return NextResponse.json({ error: "Your response could not be saved. Please try again later." }, { status: 503 });
  }
}

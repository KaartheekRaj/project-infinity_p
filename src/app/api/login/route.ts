import { NextResponse } from "next/server";
import { createPrivateSession, deletePrivateSession, passwordMatches } from "@/lib/private-session";

export async function DELETE() {
  await deletePrivateSession();
  return NextResponse.json({ ok: true }, { headers: { "Cache-Control": "no-store" } });
}

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Enter the secret key and try again." }, { status: 400 });
  }

  const password = body && typeof body === "object" && "password" in body && typeof body.password === "string"
    ? body.password
    : "";
  if (!passwordMatches(password)) {
    return NextResponse.json({ error: "That key does not open this universe, Bangaram." }, { status: 401 });
  }

  await createPrivateSession();
  return NextResponse.json({ ok: true }, { headers: { "Cache-Control": "no-store" } });
}

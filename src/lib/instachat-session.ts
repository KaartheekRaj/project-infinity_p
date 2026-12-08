import "server-only";

import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { hasPrivateSession } from "@/lib/private-session";

const COOKIE_NAME = "infinity_instachat_session";
const SESSION_SECONDS = 60 * 60 * 8;

function signingSecret() {
  const value = process.env.SESSION_SECRET;
  if (!value) throw new Error("SESSION_SECRET is not configured.");
  return value;
}

function signature(expiresAt: string) {
  return createHmac("sha256", signingSecret()).update(`instachat:${expiresAt}`).digest("hex");
}

export function instaChatPasswordMatches(input: string) {
  const expected = process.env.INSTACHAT_PASSWORD;
  if (!expected) throw new Error("INSTACHAT_PASSWORD is not configured.");
  const receivedBytes = Buffer.from(input.trim());
  const expectedBytes = Buffer.from(expected);
  return receivedBytes.length === expectedBytes.length && timingSafeEqual(receivedBytes, expectedBytes);
}

export async function createInstaChatSession() {
  const expiresAt = String(Math.floor(Date.now() / 1000) + SESSION_SECONDS);
  const cookieStore = await cookies();
  cookieStore.set(COOKIE_NAME, `${expiresAt}.${signature(expiresAt)}`, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/",
    maxAge: SESSION_SECONDS,
  });
}

export async function clearInstaChatSession() {
  const cookieStore = await cookies();
  cookieStore.delete(COOKIE_NAME);
}

export async function hasInstaChatSession() {
  if (!(await hasPrivateSession())) return false;
  const value = (await cookies()).get(COOKIE_NAME)?.value;
  if (!value) return false;
  const [expiryText, suppliedSignature, extra] = value.split(".");
  if (!expiryText || !suppliedSignature || extra || !/^\d+$/.test(expiryText)) return false;
  const expiresAt = Number(expiryText);
  if (!Number.isSafeInteger(expiresAt) || expiresAt <= Date.now() / 1000) return false;
  const expected = Buffer.from(signature(expiryText));
  const supplied = Buffer.from(suppliedSignature);
  return supplied.length === expected.length && timingSafeEqual(supplied, expected);
}

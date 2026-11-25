import "server-only";

import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

const COOKIE_NAME = "infinity_session";
const SESSION_VERSION = "2";
const SESSION_SECONDS = 60 * 60 * 8;

function sessionSecret() {
  const secret = process.env.SESSION_SECRET;
  if (!secret) throw new Error("SESSION_SECRET is missing from .env.local");
  return secret;
}

function signature(value: string) {
  return createHmac("sha256", sessionSecret()).update(`${SESSION_VERSION}:${value}`).digest("hex");
}

export function passwordMatches(input: string) {
  const expected = process.env.INFINITY_PASSWORD;
  if (!expected) throw new Error("INFINITY_PASSWORD is missing from .env.local");
  const actualBuffer = Buffer.from(input.trim());
  const expectedBuffer = Buffer.from(expected);
  return actualBuffer.length === expectedBuffer.length && timingSafeEqual(actualBuffer, expectedBuffer);
}

export async function createPrivateSession() {
  const expiresAt = Math.floor(Date.now() / 1000) + SESSION_SECONDS;
  const value = `${expiresAt}.${signature(String(expiresAt))}`;
  const cookieStore = await cookies();
  cookieStore.set(COOKIE_NAME, value, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
  });
}

export async function deletePrivateSession() {
  const cookieStore = await cookies();
  cookieStore.delete(COOKIE_NAME);
}

export async function hasPrivateSession() {
  const value = (await cookies()).get(COOKIE_NAME)?.value;
  if (!value) return false;
  const [expiryText, suppliedSignature, extra] = value.split(".");
  if (!expiryText || !suppliedSignature || extra || !/^\d+$/.test(expiryText)) return false;
  const expiresAt = Number(expiryText);
  if (!Number.isSafeInteger(expiresAt) || expiresAt <= Date.now() / 1000) return false;
  const expectedSignature = signature(expiryText);
  const supplied = Buffer.from(suppliedSignature);
  const expected = Buffer.from(expectedSignature);
  return supplied.length === expected.length && timingSafeEqual(supplied, expected);
}

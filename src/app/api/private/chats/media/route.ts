import { NextResponse } from "next/server";
import { readPrivateChatImage } from "@/lib/private-chat-archive";
import { hasPrivateSession } from "@/lib/private-session";

export const runtime = "nodejs";

export async function GET(request: Request) {
  if (!(await hasPrivateSession())) {
    return new NextResponse(null, {
      status: 401,
      headers: { "Cache-Control": "private, no-store" },
    });
  }

  const relativePath = new URL(request.url).searchParams.get("path") ?? "";
  const image = await readPrivateChatImage(relativePath);
  if (!image) {
    return new NextResponse(null, {
      status: 404,
      headers: { "Cache-Control": "private, no-store" },
    });
  }

  return new NextResponse(image.bytes, {
    headers: {
      "Content-Type": image.contentType,
      "Content-Length": String(image.bytes.byteLength),
      "Content-Disposition": "inline",
      "Cache-Control": "private, no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
}

import { NextResponse } from "next/server";
import { readPrivateChatMedia } from "@/lib/private-chat-archive";
import { hasInstaChatSession } from "@/lib/instachat-session";

export const runtime = "nodejs";

export async function GET(request: Request) {
  if (!(await hasInstaChatSession())) {
    return new NextResponse(null, {
      status: 401,
      headers: { "Cache-Control": "private, no-store" },
    });
  }

  const relativePath = new URL(request.url).searchParams.get("path") ?? "";
  const media = await readPrivateChatMedia(relativePath);
  if (!media) {
    return new NextResponse(null, {
      status: 404,
      headers: { "Cache-Control": "private, no-store" },
    });
  }

  const rangeHeader = request.headers.get("range");
  let start = 0;
  let end = media.bytes.byteLength - 1;
  let status = 200;

  if (rangeHeader) {
    const match = /^bytes=(\d*)-(\d*)$/.exec(rangeHeader);
    if (!match || (!match[1] && !match[2])) {
      return new NextResponse(null, {
        status: 416,
        headers: { "Accept-Ranges": "bytes", "Content-Range": `bytes */${media.bytes.byteLength}`, "Cache-Control": "private, no-store" },
      });
    }
    if (!match[1]) {
      const suffixLength = Number(match[2]);
      start = Math.max(0, media.bytes.byteLength - suffixLength);
    } else {
      start = Number(match[1]);
      if (match[2]) end = Math.min(Number(match[2]), end);
    }
    if (start > end || start >= media.bytes.byteLength) {
      return new NextResponse(null, {
        status: 416,
        headers: { "Accept-Ranges": "bytes", "Content-Range": `bytes */${media.bytes.byteLength}`, "Cache-Control": "private, no-store" },
      });
    }
    status = 206;
  }

  const body = media.bytes.subarray(start, end + 1);
  const headers = new Headers({
    "Content-Type": media.contentType,
    "Content-Length": String(body.byteLength),
    "Content-Disposition": "inline",
    "Cache-Control": "private, no-store",
    "X-Content-Type-Options": "nosniff",
    "Accept-Ranges": "bytes",
  });
  if (status === 206) headers.set("Content-Range", `bytes ${start}-${end}/${media.bytes.byteLength}`);

  return new NextResponse(body, { status, headers });
}

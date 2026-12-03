import { NextResponse } from "next/server";
import { hasPrivateSession } from "@/lib/private-session";
import { readPrivateChatMedia } from "@/lib/private-chat-archive";
import { getPrivatePhotoArchivePath } from "@/lib/private-cinematic";

export const runtime = "nodejs";

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!(await hasPrivateSession())) {
    return new NextResponse("Please unlock the page first.", { status: 401, headers: { "Cache-Control": "no-store" } });
  }

  const { id } = await params;
  const photoPath = getPrivatePhotoArchivePath(id);
  if (!photoPath) return new NextResponse("Not found", { status: 404, headers: { "Cache-Control": "no-store" } });

  const photo = await readPrivateChatMedia(photoPath);
  if (!photo) {
    return new NextResponse("Private photo is unavailable.", { status: 404, headers: { "Cache-Control": "private, no-store" } });
  }

  return new NextResponse(photo.bytes, {
    headers: {
      "Content-Type": photo.contentType,
      "Cache-Control": "private, no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
}

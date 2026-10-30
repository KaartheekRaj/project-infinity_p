import { readFile } from "node:fs/promises";
import { NextResponse } from "next/server";
import { hasPrivateSession } from "@/lib/private-session";
import { getPrivatePhotoPath } from "@/lib/private-cinematic";

export const runtime = "nodejs";

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!(await hasPrivateSession())) {
    return new NextResponse("Please unlock the page first.", { status: 401, headers: { "Cache-Control": "no-store" } });
  }

  const { id } = await params;
  const photoPath = getPrivatePhotoPath(id);
  if (!photoPath) return new NextResponse("Not found", { status: 404 });

  try {
    const photo = await readFile(photoPath);
    return new NextResponse(new Uint8Array(photo), {
      headers: {
        "Content-Type": "image/jpeg",
        "Cache-Control": "private, no-store",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch {
    return new NextResponse("Private photo is unavailable on this device.", { status: 404, headers: { "Cache-Control": "no-store" } });
  }
}

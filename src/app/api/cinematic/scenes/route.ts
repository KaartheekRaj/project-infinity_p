import { NextResponse } from "next/server";
import { hasPrivateSession } from "@/lib/private-session";
import { getPrivateRecapDateRange, getPrivateRecapTitle, privateRecap } from "@/lib/private-cinematic";

export async function GET() {
  if (!(await hasPrivateSession())) {
    return NextResponse.json({ error: "Please unlock the page first." }, { status: 401, headers: { "Cache-Control": "no-store" } });
  }

  const photos = Array.isArray(privateRecap?.photos) ? privateRecap.photos : [];
  const messages = Array.isArray(privateRecap?.messages) ? privateRecap.messages : [];
  if (!photos.length || !messages.length) {
    return NextResponse.json(
      { error: "The recap is still reloading. Please try again." },
      { status: 503, headers: { "Cache-Control": "no-store" } },
    );
  }

  const recap = {
    ...privateRecap,
    dateRange: getPrivateRecapDateRange(),
    title: getPrivateRecapTitle(),
    messages,
    photos: photos.map((photo) => ({
      ...photo,
      image: `/api/cinematic/photos/${photo.id}`,
    })),
  };
  return NextResponse.json(recap, { headers: { "Cache-Control": "private, no-store" } });
}

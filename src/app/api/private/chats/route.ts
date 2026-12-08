import { NextResponse } from "next/server";
import { searchPrivateChatMessages } from "@/lib/private-chat-archive";
import { hasInstaChatSession } from "@/lib/instachat-session";

function validDate(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const timestamp = Date.parse(`${value}T00:00:00.000Z`);
  return Number.isFinite(timestamp) && new Date(timestamp).toISOString().slice(0, 10) === value;
}

export async function GET(request: Request) {
  if (!(await hasInstaChatSession())) {
    return NextResponse.json(
      { error: "Sign in to view these conversations." },
      { status: 401, headers: { "Cache-Control": "private, no-store" } },
    );
  }

  const url = new URL(request.url);
  const requestedOffset = Number(url.searchParams.get("offset") ?? 0);
  const requestedLimit = Number(url.searchParams.get("limit") ?? 80);
  const offset = Number.isSafeInteger(requestedOffset) ? Math.max(0, requestedOffset) : 0;
  const limit = Number.isSafeInteger(requestedLimit) ? Math.min(200, Math.max(1, requestedLimit)) : 80;
  const query = (url.searchParams.get("q") ?? "").slice(0, 160);
  const requestedMonth = url.searchParams.get("month") ?? "";
  const month = /^\d{4}-(0[1-9]|1[0-2])$/.test(requestedMonth) ? requestedMonth : "";
  const requestedDateFrom = url.searchParams.get("from") ?? "";
  const requestedDateTo = url.searchParams.get("to") ?? "";
  if ((requestedDateFrom && !validDate(requestedDateFrom)) || (requestedDateTo && !validDate(requestedDateTo))) {
    return NextResponse.json(
      { error: "Choose valid start and end dates." },
      { status: 400, headers: { "Cache-Control": "private, no-store" } },
    );
  }
  if (requestedDateFrom && requestedDateTo && requestedDateFrom > requestedDateTo) {
    return NextResponse.json(
      { error: "The start date must be on or before the end date." },
      { status: 400, headers: { "Cache-Control": "private, no-store" } },
    );
  }
  const newest = url.searchParams.get("edge") === "newest";

  try {
    const result = await searchPrivateChatMessages({
      offset,
      limit,
      query,
      month,
      newest,
      dateFrom: requestedDateFrom,
      dateTo: requestedDateTo,
    });
    return NextResponse.json(result, {
      headers: { "Cache-Control": "private, no-store" },
    });
  } catch {
    return NextResponse.json(
      { error: "The private chat export could not be read." },
      { status: 503, headers: { "Cache-Control": "private, no-store" } },
    );
  }
}

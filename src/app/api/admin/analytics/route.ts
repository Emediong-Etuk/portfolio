import { NextResponse } from "next/server";
import { getAnalyticsSummary, parseRange } from "@/lib/analytics";

export async function GET(request: Request) {
  const days = parseRange(new URL(request.url).searchParams.get("days"));
  return NextResponse.json(await getAnalyticsSummary(days));
}

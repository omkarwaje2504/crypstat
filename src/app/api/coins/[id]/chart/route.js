import { NextResponse } from "next/server";
import { getCoinChart } from "@/lib/coingecko";
import { COIN_IDS } from "@/lib/coins";

const ALLOWED_DAYS = new Set([1, 7, 30, 90, 365]);

export async function GET(request, { params }) {
  const { id } = await params;
  if (!COIN_IDS.includes(id)) return NextResponse.json({ error: "Unknown coin" }, { status: 404 });
  const days = Number(request.nextUrl.searchParams.get("days") ?? 365);
  try {
    return NextResponse.json(await getCoinChart(id, ALLOWED_DAYS.has(days) ? days : 365));
  } catch (e) {
    return NextResponse.json({ error: e.message }, { status: 502 });
  }
}

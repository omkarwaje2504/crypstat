import { NextResponse } from "next/server";
import { getCoinMarket } from "@/lib/coingecko";
import { COIN_IDS } from "@/lib/coins";

export async function GET(_request, { params }) {
  const { id } = await params;
  if (!COIN_IDS.includes(id)) return NextResponse.json({ error: "Unknown coin" }, { status: 404 });
  try {
    return NextResponse.json(await getCoinMarket(id));
  } catch (e) {
    return NextResponse.json({ error: e.message }, { status: 502 });
  }
}

import "server-only";
import { COIN_IDS } from "./coins";

const BASE = "https://api.coingecko.com/api/v3";

function headers() {
  const key = process.env.COINGECKO_API_KEY;
  return key ? { "x-cg-demo-api-key": key, accept: "application/json" } : { accept: "application/json" };
}

async function cgFetch(path, revalidate) {
  const res = await fetch(`${BASE}${path}`, { headers: headers(), next: { revalidate } });
  if (!res.ok) {
    throw new Error(`CoinGecko request failed (${res.status})`);
  }
  return res.json();
}

function assertCoin(id) {
  if (!COIN_IDS.includes(id)) throw new Error("Unsupported coin");
}

/** Current INR price used to settle trades. Cached for 15 s across all users. */
export async function getInrPrice(id) {
  assertCoin(id);
  const data = await cgFetch(`/simple/price?ids=${COIN_IDS.join(",")}&vs_currencies=inr`, 15);
  const price = data?.[id]?.inr;
  if (typeof price !== "number" || !(price > 0)) throw new Error("Price unavailable, try again shortly");
  return price;
}

/** Market stats shown on the dashboard cards. Cached for 30 s. */
export async function getCoinMarket(id) {
  assertCoin(id);
  const d = await cgFetch(
    `/coins/${id}?localization=false&tickers=false&community_data=false&developer_data=false&sparkline=false`,
    30,
  );
  const m = d.market_data ?? {};
  return {
    id,
    name: d.name,
    image: d.image?.small ?? null,
    price: m.current_price?.inr ?? null,
    marketCap: m.market_cap?.inr ?? null,
    marketCapChange24h: m.market_cap_change_percentage_24h ?? null,
    priceChange24h: m.price_change_24h_in_currency?.inr ?? null,
    priceChangePct24h: m.price_change_percentage_24h ?? null,
    ath: m.ath?.inr ?? null,
    atl: m.atl?.inr ?? null,
    high24h: m.high_24h?.inr ?? null,
    low24h: m.low_24h?.inr ?? null,
    totalVolume: m.total_volume?.inr ?? null,
    circulatingSupply: m.circulating_supply ?? null,
    sentimentUp: d.sentiment_votes_up_percentage ?? null,
  };
}

/** All tracked coins with price, 24h change and a 7-day sparkline. Cached for 60 s. */
export async function getMarketOverview() {
  const rows = await cgFetch(
    `/coins/markets?vs_currency=inr&ids=${COIN_IDS.join(",")}&order=market_cap_desc&sparkline=true&price_change_percentage=24h,7d`,
    60,
  );
  return rows.map((r) => ({
    id: r.id,
    name: r.name,
    symbol: r.symbol?.toUpperCase(),
    image: r.image,
    price: r.current_price,
    change24h: r.price_change_percentage_24h,
    change7d: r.price_change_percentage_7d_in_currency,
    marketCap: r.market_cap,
    volume: r.total_volume,
    sparkline: r.sparkline_in_7d?.price ?? [],
  }));
}

/** Price / market cap / volume history. Cached for 5 minutes. */
export async function getCoinChart(id, days = 365) {
  assertCoin(id);
  const d = await cgFetch(`/coins/${id}/market_chart?vs_currency=inr&days=${days}`, 300);
  return { prices: d.prices ?? [], marketCaps: d.market_caps ?? [], volumes: d.total_volumes ?? [] };
}

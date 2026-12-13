"use client";

/* eslint-disable @next/next/no-img-element -- remote CoinGecko icons */
import { useEffect, useState } from "react";
import { COINS, getCoin } from "@/lib/coins";
import { formatInr, formatQty } from "@/lib/format";
import CoinStats from "./CoinStats";
import Charts from "./Charts";
import TradeForm from "./TradeForm";
import Modal from "../Modal";
import { Button, Card, Change, cx } from "../ui";

const POLL_MS = 30_000;

export default function Dashboard({ initialCoin, wallet, holdings }) {
  const [coinId, setCoinId] = useState(initialCoin);
  const [market, setMarket] = useState(null);
  const [marketError, setMarketError] = useState("");
  const [trade, setTrade] = useState(null); // "buy" | "sell" | null
  const coin = getCoin(coinId);
  const available = holdings[coinId] ?? 0;
  const holdingValue = market?.price ? available * market.price : null;

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      try {
        const res = await fetch(`/api/coins/${coinId}`);
        const data = await res.json();
        if (cancelled) return;
        if (!res.ok) throw new Error(data.error || "Failed to load market data");
        setMarket(data);
        setMarketError("");
      } catch (e) {
        if (!cancelled) setMarketError(e.message);
      }
    };
    setMarket(null);
    load();
    const t = setInterval(load, POLL_MS);
    return () => {
      cancelled = true;
      clearInterval(t);
    };
  }, [coinId]);

  const selectCoin = (id) => {
    setCoinId(id);
    window.history.replaceState(null, "", `/dashboard?coin=${id}`);
  };

  return (
    <div className="mx-auto flex max-w-[1600px] flex-col gap-6 px-4 py-6 sm:px-6 lg:flex-row lg:px-8">
      {/* Coin list: horizontal chips on mobile, sidebar on desktop */}
      <aside className="lg:sticky lg:top-24 lg:h-[calc(100vh-8rem)] lg:w-60 lg:shrink-0">
        <Card className="h-full p-2 lg:p-3">
          <p className="hidden px-3 pb-2 pt-1 text-xs font-semibold uppercase tracking-wider text-slate-500 lg:block">Markets</p>
          <ul className="no-scrollbar flex gap-1 overflow-x-auto lg:flex-col lg:overflow-visible">
            {COINS.map((c) => {
              const active = coinId === c.id;
              const held = (holdings[c.id] ?? 0) > 0;
              return (
                <li key={c.id} className="shrink-0">
                  <button
                    onClick={() => selectCoin(c.id)}
                    className={cx(
                      "flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-medium transition cursor-pointer",
                      active ? "bg-gradient-to-r from-brand-500/20 to-transparent text-white ring-1 ring-inset ring-brand-500/30" : "text-slate-400 hover:bg-white/5 hover:text-white",
                    )}
                  >
                    <img src={c.image} alt="" className="h-6 w-6" />
                    <span className="whitespace-nowrap">{c.name}</span>
                    {held && <span className="ml-auto hidden h-1.5 w-1.5 rounded-full bg-emerald-400 lg:block" title="You hold this coin" />}
                  </button>
                </li>
              );
            })}
          </ul>
        </Card>
      </aside>

      <main className="min-w-0 flex-1 space-y-6">
        {/* Coin header */}
        <Card className="relative overflow-hidden p-6">
          <div className="absolute -right-20 -top-20 h-56 w-56 rounded-full bg-brand-600/20 blur-3xl" />
          <div className="relative flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
            <div className="flex items-center gap-4">
              <img src={coin.image} alt="" className="h-14 w-14 rounded-full bg-white/5 p-1" />
              <div>
                <div className="flex items-center gap-2">
                  <h1 className="text-2xl font-bold">{coin.name}</h1>
                  <span className="rounded-md bg-white/5 px-2 py-0.5 text-xs font-semibold uppercase text-slate-400">{coin.id}</span>
                </div>
                <div className="mt-1 flex flex-wrap items-baseline gap-3">
                  <span className={cx("font-display text-3xl font-bold tabular-nums text-white", !market && "animate-pulse text-slate-600")}>
                    {market ? formatInr(market.price) : "₹ —"}
                  </span>
                  {market && <Change value={market.priceChangePct24h} className="text-sm" />}
                  {market && <span className="text-xs text-slate-500">24h</span>}
                </div>
              </div>
            </div>
            <div className="flex gap-3">
              <Button variant="success" size="lg" className="flex-1 md:flex-none md:min-w-28" disabled={!market?.price} onClick={() => setTrade("buy")}>
                Buy
              </Button>
              <Button variant="danger" size="lg" className="flex-1 md:flex-none md:min-w-28" disabled={!market?.price || available <= 0} onClick={() => setTrade("sell")} title={available <= 0 ? `You don't hold any ${coin.name}` : undefined}>
                Sell
              </Button>
            </div>
          </div>
          <div className="relative mt-6 grid grid-cols-1 gap-3 border-t border-white/5 pt-6 sm:grid-cols-3">
            <Portfolio label="Wallet balance" value={formatInr(wallet)} />
            <Portfolio label={`${coin.name} held`} value={formatQty(available)} />
            <Portfolio label="Holding value" value={holdingValue === null ? "—" : formatInr(holdingValue)} />
          </div>
          {marketError && <p className="relative mt-4 text-sm text-rose-400">{marketError}. Retrying shortly…</p>}
        </Card>

        <CoinStats market={market} />
        <Charts coinId={coinId} />
      </main>

      <Modal open={trade !== null} onClose={() => setTrade(null)} title={`${trade === "sell" ? "Sell" : "Buy"} ${coin.name}`}>
        {trade && market?.price && (
          <TradeForm key={`${trade}-${coinId}`} side={trade} coin={coin} price={market.price} wallet={wallet} available={available} onDone={() => setTrade(null)} />
        )}
      </Modal>
    </div>
  );
}

function Portfolio({ label, value }) {
  return (
    <div className="rounded-xl bg-white/[0.03] px-4 py-3 ring-1 ring-inset ring-white/5">
      <p className="text-xs text-slate-500">{label}</p>
      <p className="mt-0.5 truncate font-semibold tabular-nums text-white">{value}</p>
    </div>
  );
}

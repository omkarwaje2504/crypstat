import { formatCompact, formatInr, formatPercent } from "@/lib/format";
import { Card, cx } from "../ui";

// Whole rupees for big prices so the cards stay readable; paise only for small prices.
const price = (n) => (n === null || n === undefined ? "—" : Math.abs(n) >= 1000 ? "₹" + Math.round(n).toLocaleString("en-IN") : formatInr(n));

export default function CoinStats({ market }) {
  const m = market ?? {};
  const range = m.high24h && m.low24h && m.price ? Math.min(100, Math.max(0, ((m.price - m.low24h) / (m.high24h - m.low24h || 1)) * 100)) : null;
  const stats = [
    { label: "Market cap", value: "₹" + formatCompact(m.marketCap), sub: m.marketCapChange24h, subLabel: "24h" },
    { label: "Total volume", value: "₹" + formatCompact(m.totalVolume) },
    { label: "Circulating supply", value: formatCompact(m.circulatingSupply) },
    { label: "Positive sentiment", value: formatPercent(m.sentimentUp) },
    { label: "All-time high", value: price(m.ath) },
    { label: "All-time low", value: price(m.atl) },
  ];
  return (
    <div className="grid gap-4 lg:grid-cols-3">
      <Card className="p-5 lg:col-span-1">
        <p className="text-xs text-slate-500">24h range</p>
        <div className="mt-4 flex flex-wrap justify-between gap-x-4 gap-y-1 text-sm font-semibold tabular-nums">
          <span className="text-rose-400">{market ? price(m.low24h) : "—"}</span>
          <span className="text-emerald-400">{market ? price(m.high24h) : "—"}</span>
        </div>
        <div className="relative mt-3 h-2 rounded-full bg-gradient-to-r from-rose-500/60 via-amber-400/60 to-emerald-500/60">
          {range !== null && (
            <span className="absolute top-1/2 h-4 w-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-ink-950 bg-white shadow" style={{ left: `${range}%` }} />
          )}
        </div>
        <div className="mt-2 flex justify-between text-xs text-slate-500">
          <span>Low</span>
          <span>High</span>
        </div>
      </Card>
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:col-span-2">
        {stats.map((s) => (
          <Card key={s.label} className="p-4">
            <p className="text-xs text-slate-500">{s.label}</p>
            <p className={cx("mt-1 truncate font-semibold tabular-nums text-white", !market && "animate-pulse text-slate-600")}>{market ? s.value : "—"}</p>
            {market && s.sub !== undefined && s.sub !== null && (
              <p className={cx("text-xs font-medium", s.sub >= 0 ? "text-emerald-400" : "text-rose-400")}>
                {s.sub >= 0 ? "+" : ""}
                {Number(s.sub).toFixed(2)}% {s.subLabel}
              </p>
            )}
          </Card>
        ))}
      </div>
    </div>
  );
}

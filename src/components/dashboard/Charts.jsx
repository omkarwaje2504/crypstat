"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import { formatCompact } from "@/lib/format";
import { Card, cx } from "../ui";

const Chart = dynamic(() => import("react-apexcharts"), {
  ssr: false,
  loading: () => <div className="h-72 animate-pulse rounded-xl bg-white/[0.03]" />,
});

const RANGES = [
  { days: 1, label: "24H" },
  { days: 7, label: "7D" },
  { days: 30, label: "1M" },
  { days: 90, label: "3M" },
  { days: 365, label: "1Y" },
];

function options(color, { short = false } = {}) {
  return {
    chart: { background: "transparent", foreColor: "#64748b", toolbar: { show: false }, zoom: { enabled: false }, animations: { enabled: false }, fontFamily: "inherit" },
    theme: { mode: "dark" },
    grid: { borderColor: "rgba(255,255,255,0.05)", strokeDashArray: 4, padding: { left: 8, right: 8 } },
    stroke: { width: 2, curve: "smooth" },
    xaxis: { type: "datetime", axisBorder: { show: false }, axisTicks: { show: false }, labels: { datetimeUTC: false } },
    yaxis: { labels: { formatter: (v) => (short ? formatCompact(v) : "₹" + formatCompact(v)) } },
    dataLabels: { enabled: false },
    noData: { text: "Loading…", style: { color: "#64748b" } },
    fill: { type: "gradient", gradient: { shadeIntensity: 1, opacityFrom: 0.35, opacityTo: 0, stops: [0, 95] } },
    tooltip: { theme: "dark", x: { format: "dd MMM yyyy, HH:mm" }, y: { formatter: (v) => "₹" + v?.toLocaleString("en-IN", { maximumFractionDigits: 2 }) } },
    colors: [color],
  };
}

const priceOpts = options("#9b85ff");
const capOpts = options("#22d3ee");
const volOpts = options("#34d399");

export default function Charts({ coinId }) {
  const [days, setDays] = useState(30);
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    setData(null);
    setError("");
    fetch(`/api/coins/${coinId}/chart?days=${days}`)
      .then(async (r) => {
        const d = await r.json();
        if (!r.ok) throw new Error(d.error || "Failed to load chart");
        if (!cancelled) setData(d);
      })
      .catch((e) => !cancelled && setError(e.message));
    return () => {
      cancelled = true;
    };
  }, [coinId, days]);

  const first = data?.prices?.[0]?.[1];
  const last = data?.prices?.at(-1)?.[1];
  const periodChange = first && last ? ((last - first) / first) * 100 : null;

  return (
    <div className="space-y-6">
      <Card className="p-5 sm:p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-lg font-semibold">Price</h2>
            {periodChange !== null && (
              <p className="text-sm text-slate-500">
                <span className={periodChange >= 0 ? "text-emerald-400" : "text-rose-400"}>
                  {periodChange >= 0 ? "+" : ""}
                  {periodChange.toFixed(2)}%
                </span>{" "}
                over {RANGES.find((r) => r.days === days)?.label}
              </p>
            )}
          </div>
          <div className="inline-flex rounded-xl bg-white/[0.04] p-1 ring-1 ring-inset ring-white/5" role="tablist">
            {RANGES.map((r) => (
              <button
                key={r.days}
                role="tab"
                aria-selected={days === r.days}
                onClick={() => setDays(r.days)}
                className={cx("rounded-lg px-3 py-1.5 text-xs font-semibold transition cursor-pointer", days === r.days ? "bg-brand-500 text-white shadow" : "text-slate-400 hover:text-white")}
              >
                {r.label}
              </button>
            ))}
          </div>
        </div>
        {error && <p className="mt-4 text-sm text-rose-400">{error}</p>}
        <div className="mt-4 -mx-2">
          <Chart options={priceOpts} series={[{ name: "Price", data: data?.prices ?? [] }]} type="area" height={340} />
        </div>
      </Card>
      <div className="grid gap-6 md:grid-cols-2">
        <Card className="p-5 sm:p-6">
          <h2 className="text-lg font-semibold">Market cap</h2>
          <Chart options={capOpts} series={[{ name: "Market cap", data: data?.marketCaps ?? [] }]} type="area" height={240} />
        </Card>
        <Card className="p-5 sm:p-6">
          <h2 className="text-lg font-semibold">Volume</h2>
          <Chart options={volOpts} series={[{ name: "Volume", data: data?.volumes ?? [] }]} type="area" height={240} />
        </Card>
      </div>
    </div>
  );
}

"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { buyAction, sellAction } from "@/actions/trade";
import { formatInr, formatQty } from "@/lib/format";
import { showSuccess } from "../alerts";
import { Alert, Button, Spinner, cx } from "../ui";

export default function TradeForm({ side, coin, price, wallet, available, onDone }) {
  const router = useRouter();
  const [mode, setMode] = useState("amount");
  const [value, setValue] = useState("");
  const [error, setError] = useState("");
  const [pending, startTransition] = useTransition();
  const isBuy = side === "buy";

  const n = Number(value);
  const estQty = mode === "quantity" ? n : n / price;
  const estAmount = mode === "amount" ? n : n * price;
  const max = isBuy ? (mode === "amount" ? wallet : wallet / price) : mode === "quantity" ? available : available * price;

  const setPct = (p) => {
    const v = max * p;
    setValue(mode === "amount" ? (Math.floor(v * 100) / 100).toString() : (Math.floor(v * 1e8) / 1e8).toString());
  };

  const submit = (e) => {
    e.preventDefault();
    setError("");
    if (!(n > 0)) return setError("Enter an amount or quantity to continue.");
    if (isBuy && estAmount > wallet) return setError("Insufficient wallet balance. Add funds and try again.");
    if (!isBuy && estQty > available) return setError("Quantity exceeds your holdings. Try a lower quantity.");
    startTransition(async () => {
      const res = await (isBuy ? buyAction : sellAction)({ coin: coin.id, mode, value: n });
      if (res.error) return setError(res.error);
      onDone();
      router.refresh();
      showSuccess(res.message);
    });
  };

  return (
    <form onSubmit={submit} className="space-y-5">
      <div className="flex items-center justify-between rounded-2xl bg-white/[0.03] px-4 py-3 ring-1 ring-inset ring-white/5">
        <span className="text-sm text-slate-400">Market price</span>
        <span className="font-semibold tabular-nums text-white">{formatInr(price)}</span>
      </div>

      <div className="grid grid-cols-2 rounded-xl bg-white/[0.04] p-1 ring-1 ring-inset ring-white/5">
        {[
          ["amount", "By amount (₹)"],
          ["quantity", "By quantity"],
        ].map(([m, label]) => (
          <button
            key={m}
            type="button"
            onClick={() => {
              setMode(m);
              setValue("");
            }}
            className={cx("rounded-lg py-2 text-sm font-semibold transition cursor-pointer", mode === m ? "bg-white/10 text-white" : "text-slate-400 hover:text-white")}
          >
            {label}
          </button>
        ))}
      </div>

      <div>
        <div className="relative">
          <input
            type="number"
            inputMode="decimal"
            min="0"
            step="any"
            autoFocus
            value={value}
            onChange={(e) => setValue(e.target.value)}
            placeholder="0"
            aria-label={mode === "amount" ? "Amount in rupees" : `Quantity of ${coin.name}`}
            className="block w-full rounded-2xl bg-ink-900 px-4 py-4 pr-20 font-display text-3xl font-bold text-white placeholder:text-slate-700 ring-1 ring-inset ring-white/10 focus:outline-none focus:ring-2 focus:ring-brand-500"
          />
          <span className="absolute right-4 top-1/2 -translate-y-1/2 text-sm font-semibold uppercase text-slate-500">{mode === "amount" ? "INR" : coin.id.slice(0, 5)}</span>
        </div>
        <div className="mt-2 grid grid-cols-4 gap-2">
          {[0.25, 0.5, 0.75, 1].map((p) => (
            <button key={p} type="button" onClick={() => setPct(p)} className="rounded-lg bg-white/[0.04] py-1.5 text-xs font-semibold text-slate-400 ring-1 ring-inset ring-white/5 hover:text-white cursor-pointer">
              {p === 1 ? "Max" : `${p * 100}%`}
            </button>
          ))}
        </div>
      </div>

      <dl className="space-y-2 rounded-2xl bg-white/[0.03] p-4 text-sm ring-1 ring-inset ring-white/5">
        <Row label={mode === "amount" ? "You get (approx.)" : "Total (approx.)"} value={n > 0 ? (mode === "amount" ? `${formatQty(estQty)} ${coin.name}` : formatInr(estAmount)) : "—"} strong />
        <Row label="Wallet balance" value={formatInr(wallet)} />
        <Row label={`${coin.name} held`} value={formatQty(available)} />
      </dl>

      <Alert>{error}</Alert>
      <Button type="submit" size="lg" variant={isBuy ? "success" : "danger"} disabled={pending} className="w-full">
        {pending && <Spinner />}
        {pending ? "Processing…" : `${isBuy ? "Buy" : "Sell"} ${coin.name}`}
      </Button>
      <p className="text-center text-xs text-slate-500">Final price is confirmed on the server at the moment of the trade.</p>
    </form>
  );
}

function Row({ label, value, strong }) {
  return (
    <div className="flex items-center justify-between gap-4">
      <dt className="text-slate-500">{label}</dt>
      <dd className={cx("tabular-nums", strong ? "font-semibold text-white" : "text-slate-300")}>{value}</dd>
    </div>
  );
}

"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { confirmTopupAction, startTopupAction, withdrawAction } from "@/actions/wallet";
import { formatInr } from "@/lib/format";
import { showSuccess } from "../alerts";
import Modal from "../Modal";
import { CryptoTable, WalletTable } from "../TransactionTables";
import { Alert, Button, Card, Field, Input, Spinner, cx } from "../ui";

function loadRazorpay() {
  if (window.Razorpay) return Promise.resolve(true);
  return new Promise((resolve) => {
    const s = document.createElement("script");
    s.src = "https://checkout.razorpay.com/v1/checkout.js";
    s.onload = () => resolve(true);
    s.onerror = () => resolve(false);
    document.body.appendChild(s);
  });
}

const QUICK = [1000, 5000, 10000, 25000];

export default function Wallet({ walletId, balance, transactions }) {
  const router = useRouter();
  const [dialog, setDialog] = useState(null); // "add" | "withdraw" | null
  const [amount, setAmount] = useState("");
  const [upi, setUpi] = useState("");
  const [error, setError] = useState("");
  const [pending, startTransition] = useTransition();
  const [view, setView] = useState("crypto");

  const open = (d) => {
    setDialog(d);
    setAmount("");
    setUpi("");
    setError("");
  };

  const done = (message) => {
    setDialog(null);
    router.refresh();
    showSuccess(message);
  };

  const addFunds = () => {
    setError("");
    startTransition(async () => {
      const res = await startTopupAction(amount);
      if (res.error) return setError(res.error);
      if (res.mode === "demo") return done(res.message);

      if (!(await loadRazorpay())) return setError("Razorpay SDK failed to load");
      const rzp = new window.Razorpay({
        key: res.keyId,
        order_id: res.orderId,
        amount: res.amount,
        currency: "INR",
        name: "Crypstat Wallet",
        description: "Add funds to your Crypstat wallet",
        theme: { color: "#7c5cff" },
        handler: async (r) => {
          const confirmed = await confirmTopupAction({
            orderId: r.razorpay_order_id,
            paymentId: r.razorpay_payment_id,
            signature: r.razorpay_signature,
          });
          if (confirmed.error) setError(confirmed.error);
          else done(confirmed.message);
        },
      });
      rzp.on("payment.failed", (r) => setError(r.error?.description ?? "Payment failed"));
      rzp.open();
    });
  };

  const withdraw = () => {
    setError("");
    startTransition(async () => {
      const res = await withdrawAction({ amount, upiId: upi });
      if (res.error) return setError(res.error);
      done(res.message);
    });
  };

  const cryptoTx = transactions.filter((t) => t.type === "purchase" || t.type === "sell");
  const walletTx = transactions.filter((t) => t.type === "wallet_add" || t.type === "wallet_withdraw");
  const added = walletTx.filter((t) => t.type === "wallet_add" && t.status === "completed").reduce((s, t) => s + Number(t.amount), 0);
  const pendingOut = walletTx.filter((t) => t.type === "wallet_withdraw" && t.status === "pending").reduce((s, t) => s + Number(t.amount), 0);

  return (
    <div className="space-y-8">
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="relative isolate overflow-hidden rounded-3xl bg-gradient-to-br from-brand-500 via-brand-600 to-ink-800 p-7 shadow-2xl shadow-brand-600/20 lg:col-span-2">
          <div className="absolute -right-16 -top-16 -z-10 h-64 w-64 rounded-full bg-accent-400/30 blur-3xl" />
          <div className="bg-grid absolute inset-0 -z-10 opacity-40" />
          <p className="text-sm font-medium text-white/70">Available balance</p>
          <p className="mt-2 font-display text-4xl font-bold tabular-nums text-white sm:text-5xl">{formatInr(balance)}</p>
          <p className="mt-4 break-all font-mono text-xs text-white/50">Wallet ID · {walletId}</p>
          <div className="mt-6 flex flex-wrap gap-3">
            <button
              onClick={() => open("add")}
              className="inline-flex h-10 items-center rounded-xl bg-white px-5 text-sm font-semibold text-ink-950 transition hover:bg-white/90 active:scale-[0.98] cursor-pointer"
            >
              + Add funds
            </button>
            <button
              onClick={() => open("withdraw")}
              className="inline-flex h-10 items-center rounded-xl bg-white/10 px-5 text-sm font-semibold text-white ring-1 ring-inset ring-white/20 transition hover:bg-white/20 active:scale-[0.98] cursor-pointer"
            >
              Withdraw
            </button>
          </div>
        </div>
        <div className="grid gap-4">
          <Card className="p-5">
            <p className="text-xs text-slate-500">Total added</p>
            <p className="mt-1 text-xl font-semibold tabular-nums text-white">{formatInr(added)}</p>
          </Card>
          <Card className="p-5">
            <p className="text-xs text-slate-500">Pending withdrawals</p>
            <p className="mt-1 text-xl font-semibold tabular-nums text-amber-300">{formatInr(pendingOut)}</p>
          </Card>
        </div>
      </div>

      <Card className="overflow-hidden">
        <div className="flex flex-col gap-3 border-b border-white/5 p-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <h2 className="text-lg font-semibold">Transactions</h2>
          <div className="inline-flex rounded-xl bg-white/[0.04] p-1 ring-1 ring-inset ring-white/5">
            {[
              ["crypto", `Trades (${cryptoTx.length})`],
              ["wallet", `Wallet (${walletTx.length})`],
            ].map(([id, label]) => (
              <button
                key={id}
                onClick={() => setView(id)}
                className={cx("rounded-lg px-4 py-1.5 text-sm font-semibold transition cursor-pointer", view === id ? "bg-white/10 text-white" : "text-slate-400 hover:text-white")}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
        {view === "crypto" ? <CryptoTable rows={cryptoTx} /> : <WalletTable rows={walletTx} />}
      </Card>

      <Modal open={dialog !== null} onClose={() => setDialog(null)} title={dialog === "add" ? "Add funds" : "Withdraw funds"}>
        <div className="space-y-5">
          <Field label="Amount (₹)" htmlFor="wallet-amount" hint={dialog === "withdraw" ? `Available: ${formatInr(balance)}` : undefined}>
            <Input id="wallet-amount" type="number" min="1" step="0.01" value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="0.00" autoFocus className="text-lg" />
          </Field>
          {dialog === "add" && (
            <div className="grid grid-cols-4 gap-2">
              {QUICK.map((q) => (
                <button key={q} type="button" onClick={() => setAmount(String(q))} className="rounded-lg bg-white/[0.04] py-2 text-xs font-semibold text-slate-300 ring-1 ring-inset ring-white/5 hover:text-white cursor-pointer">
                  ₹{q.toLocaleString("en-IN")}
                </button>
              ))}
            </div>
          )}
          {dialog === "withdraw" && (
            <>
              <Field label="UPI ID" htmlFor="wallet-upi" hint="Withdrawals are sent by UPI only.">
                <Input id="wallet-upi" type="text" value={upi} onChange={(e) => setUpi(e.target.value)} placeholder="name@bank" />
              </Field>
            </>
          )}
          <Alert>{error}</Alert>
          <Button size="lg" disabled={pending} onClick={dialog === "add" ? addFunds : withdraw} className="w-full">
            {pending && <Spinner />}
            {pending ? "Processing…" : dialog === "add" ? "Add money" : "Request withdrawal"}
          </Button>
        </div>
      </Modal>
    </div>
  );
}

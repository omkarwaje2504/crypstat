/* eslint-disable @next/next/no-img-element -- remote CoinGecko icons */
import Link from "next/link";
import { notFound } from "next/navigation";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { db, schema } from "@/db";
import { getHoldings, getTransactions } from "@/lib/queries";
import { getCoin } from "@/lib/coins";
import { formatDate, formatInr, formatQty } from "@/lib/format";
import Avatar from "@/components/Avatar";
import { CryptoTable, WalletTable } from "@/components/TransactionTables";
import { Badge, Card, EmptyState } from "@/components/ui";

export default async function AdminUserPage({ params }) {
  const { id } = await params;
  if (!z.uuid().safeParse(id).success) notFound();
  const [user] = await db.select().from(schema.users).where(eq(schema.users.id, id)).limit(1);
  if (!user) notFound();
  const [holdings, txs] = await Promise.all([getHoldings(id), getTransactions(id)]);

  const details = [
    ["Email", user.email],
    ["Mobile", user.contact],
    ["Gender", user.gender],
    ["Birthdate", user.birthdate],
    ["Address", user.address],
    ["City", user.city],
    ["State", user.state],
    ["PIN code", user.pincode],
  ];

  return (
    <div className="space-y-8">
      <Link href="/admin/dashboard" className="text-sm font-medium text-slate-400 hover:text-white">
        ← Back to users
      </Link>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="p-6 text-center">
          <Avatar src={user.imageUrl} name={user.firstName} className="mx-auto h-24 w-24 text-3xl" />
          <h1 className="mt-4 text-xl font-bold capitalize">
            {user.firstName} {user.lastName}
          </h1>
          <div className="mt-2 flex justify-center gap-2">
            <Badge tone={user.role === "admin" ? "brand" : "neutral"}>{user.role}</Badge>
          </div>
          <p className="mt-3 text-xs text-slate-500">Joined {formatDate(user.createdAt)}</p>
          <div className="mt-6 rounded-xl bg-white/[0.03] p-4 ring-1 ring-inset ring-white/5">
            <p className="text-xs text-slate-500">Wallet balance</p>
            <p className="font-display text-2xl font-bold tabular-nums text-white">{formatInr(user.walletBalance)}</p>
          </div>
        </Card>

        <Card className="p-6 lg:col-span-2">
          <h2 className="font-semibold">Details</h2>
          <dl className="mt-4 grid gap-x-6 gap-y-4 sm:grid-cols-2">
            {details.map(([k, v]) => (
              <div key={k}>
                <dt className="text-xs text-slate-500">{k}</dt>
                <dd className="mt-0.5 text-sm capitalize text-slate-200">{v || "—"}</dd>
              </div>
            ))}
          </dl>
          <h2 className="mt-8 font-semibold">Holdings</h2>
          <div className="mt-3 flex flex-wrap gap-2">
            {holdings.length === 0 && <span className="text-sm text-slate-500">No coins held</span>}
            {holdings.map((h) => {
              const c = getCoin(h.coin);
              return (
                <span key={h.coin} className="flex items-center gap-2 rounded-xl bg-white/[0.04] px-3 py-2 text-sm ring-1 ring-inset ring-white/5">
                  {c && <img src={c.image} alt="" className="h-5 w-5" />}
                  <span className="text-slate-300">{c?.name ?? h.coin}</span>
                  <span className="font-semibold tabular-nums text-white">{formatQty(h.quantity)}</span>
                </span>
              );
            })}
          </div>
        </Card>
      </div>

      <Card className="overflow-hidden">
        <h2 className="border-b border-white/5 px-5 py-4 font-semibold">Trades</h2>
        <CryptoTable rows={txs.filter((t) => t.type === "purchase" || t.type === "sell")} />
      </Card>
      <Card className="overflow-hidden">
        <h2 className="border-b border-white/5 px-5 py-4 font-semibold">Wallet activity</h2>
        {txs.some((t) => t.type.startsWith("wallet")) ? (
          <WalletTable rows={txs.filter((t) => t.type === "wallet_add" || t.type === "wallet_withdraw")} />
        ) : (
          <EmptyState title="No wallet activity" />
        )}
      </Card>
    </div>
  );
}

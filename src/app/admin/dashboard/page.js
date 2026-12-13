/* eslint-disable @next/next/no-img-element -- data URL images */
import Link from "next/link";
import { count, desc, eq, inArray, sql } from "drizzle-orm";
import { db, schema } from "@/db";
import { getBlogPosts } from "@/lib/queries";
import { formatDate, formatInr } from "@/lib/format";
import { CryptoTable, WalletTable } from "@/components/TransactionTables";
import Avatar from "@/components/Avatar";
import BlogWriter from "@/components/admin/BlogWriter";
import { DeletePostButton, SettleWithdrawalButtons } from "@/components/admin/AdminButtons";
import { Badge, Card, EmptyState, PageHeader, buttonClass } from "@/components/ui";

export const metadata = { title: "Admin" };

async function transactionsWithUser(types) {
  return db
    .select({
      id: schema.transactions.id,
      type: schema.transactions.type,
      status: schema.transactions.status,
      coin: schema.transactions.coin,
      quantity: schema.transactions.quantity,
      price: schema.transactions.price,
      amount: schema.transactions.amount,
      reference: schema.transactions.reference,
      paymentId: schema.transactions.paymentId,
      upiId: schema.transactions.upiId,
      createdAt: schema.transactions.createdAt,
      userEmail: schema.users.email,
    })
    .from(schema.transactions)
    .innerJoin(schema.users, eq(schema.users.id, schema.transactions.userId))
    .where(inArray(schema.transactions.type, types))
    .orderBy(desc(schema.transactions.createdAt))
    .limit(500);
}

async function Overview() {
  const [[u], [t], [p]] = await Promise.all([
    db.select({ users: count(), wallets: sql`coalesce(sum(${schema.users.walletBalance}), 0)` }).from(schema.users),
    db
      .select({ trades: count(), volume: sql`coalesce(sum(${schema.transactions.amount}), 0)` })
      .from(schema.transactions)
      .where(inArray(schema.transactions.type, ["purchase", "sell"])),
    db
      .select({ pending: count() })
      .from(schema.transactions)
      .where(sql`${schema.transactions.type} = 'wallet_withdraw' and ${schema.transactions.status} = 'pending'`),
  ]);
  const stats = [
    ["Users", u.users.toLocaleString("en-IN")],
    ["Wallet balances", formatInr(u.wallets)],
    ["Trades", t.trades.toLocaleString("en-IN")],
    ["Trade volume", formatInr(t.volume)],
  ];
  return (
    <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
      {stats.map(([label, value]) => (
        <Card key={label} className="p-5">
          <p className="text-xs text-slate-500">{label}</p>
          <p className="mt-1 truncate font-display text-xl font-bold tabular-nums text-white sm:text-2xl">{value}</p>
        </Card>
      ))}
      {p.pending > 0 && (
        <Link href="/admin/dashboard?tab=withdrawals" className="col-span-full rounded-2xl bg-amber-500/10 px-5 py-3 text-sm text-amber-200 ring-1 ring-amber-500/20 hover:bg-amber-500/15">
          {p.pending} withdrawal{p.pending > 1 ? "s" : ""} waiting for review →
        </Link>
      )}
    </div>
  );
}

async function UsersTab() {
  const users = await db
    .select({
      id: schema.users.id,
      email: schema.users.email,
      role: schema.users.role,
      firstName: schema.users.firstName,
      lastName: schema.users.lastName,
      city: schema.users.city,
      contact: schema.users.contact,
      imageUrl: schema.users.imageUrl,
      walletBalance: schema.users.walletBalance,
      createdAt: schema.users.createdAt,
    })
    .from(schema.users)
    .orderBy(desc(schema.users.createdAt));

  return (
    <div className="space-y-8">
      <PageHeader eyebrow="Overview" title="Users" description="Everyone who has signed up, newest first." />
      <Overview />
      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] text-sm">
            <thead>
              <tr className="border-b border-white/5 text-left text-xs uppercase tracking-wider text-slate-500">
                <th className="px-5 py-3 font-medium">User</th>
                <th className="px-5 py-3 font-medium">City</th>
                <th className="px-5 py-3 font-medium">Contact</th>
                <th className="px-5 py-3 text-right font-medium">Wallet</th>
                <th className="px-5 py-3 font-medium">Joined</th>
                <th className="px-5 py-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.04]">
              {users.map((u) => (
                <tr key={u.id} className="transition hover:bg-white/[0.02]">
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-3">
                      <Avatar src={u.imageUrl} name={u.firstName} className="h-9 w-9 text-sm" />
                      <div>
                        <p className="flex items-center gap-2 font-medium capitalize text-white">
                          {u.firstName} {u.lastName}
                          {u.role === "admin" && <Badge tone="brand">admin</Badge>}
                        </p>
                        <p className="text-xs text-slate-500">{u.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-5 py-4 text-slate-400">{u.city || "—"}</td>
                  <td className="px-5 py-4 text-slate-400">{u.contact || "—"}</td>
                  <td className="px-5 py-4 text-right font-medium tabular-nums text-white">{formatInr(u.walletBalance)}</td>
                  <td className="whitespace-nowrap px-5 py-4 text-slate-400">{formatDate(u.createdAt)}</td>
                  <td className="px-5 py-4 text-right">
                    <Link href={`/admin/dashboard/users/${u.id}`} className={buttonClass({ variant: "secondary", size: "sm" })}>
                      View
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}

async function BlogTab() {
  const posts = await getBlogPosts();
  return (
    <div className="space-y-8">
      <PageHeader eyebrow="Content" title="Blog" description="Write and manage market insight posts." />
      <div className="grid gap-8 xl:grid-cols-5">
        <div className="xl:col-span-3">
          <BlogWriter />
        </div>
        <Card className="h-fit overflow-hidden xl:col-span-2">
          <h2 className="border-b border-white/5 px-5 py-4 font-semibold">Published ({posts.length})</h2>
          {posts.length === 0 ? (
            <EmptyState title="No posts yet" />
          ) : (
            <ul className="divide-y divide-white/[0.04]">
              {posts.map((p) => (
                <li key={p.id} className="flex items-center gap-4 px-5 py-3">
                  <img src={p.image} alt="" className="h-12 w-20 shrink-0 rounded-lg object-cover" />
                  <div className="min-w-0 flex-1">
                    <Link href={`/blog/${p.slug}`} className="line-clamp-2 text-sm font-medium text-white hover:text-brand-300">
                      {p.title}
                    </Link>
                    <p className="text-xs text-slate-500">{formatDate(p.createdAt)}</p>
                  </div>
                  <DeletePostButton id={p.id} />
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </div>
  );
}

export default async function AdminDashboardPage({ searchParams }) {
  const { tab } = await searchParams;
  if (tab === "transactions") {
    return (
      <div className="space-y-8">
        <PageHeader eyebrow="Activity" title="Trades" description="Every buy and sell across all users." />
        <Card className="overflow-hidden">
          <CryptoTable rows={await transactionsWithUser(["purchase", "sell"])} showUser />
        </Card>
      </div>
    );
  }
  if (tab === "withdrawals") {
    const rows = await transactionsWithUser(["wallet_add", "wallet_withdraw"]);
    return (
      <div className="space-y-8">
        <PageHeader eyebrow="Activity" title="Wallet activity" description="Top-ups and UPI withdrawals. Pay out pending withdrawals, or reject them to refund the user." />
        <Card className="overflow-hidden">
          <WalletTable rows={rows} showUser renderActions={(t) => (t.type === "wallet_withdraw" && t.status === "pending" ? <SettleWithdrawalButtons id={t.id} /> : null)} />
        </Card>
      </div>
    );
  }
  if (tab === "blog") return <BlogTab />;
  return <UsersTab />;
}

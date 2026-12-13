/* eslint-disable @next/next/no-img-element -- remote CoinGecko icons */
import { getCoin } from "@/lib/coins";
import { formatDateTime, formatInr, formatQty } from "@/lib/format";
import { Badge, EmptyState } from "./ui";

const th = "px-5 py-3 font-medium";
const td = "px-5 py-4";

const STATUS_TONE = { pending: "warn", completed: "up", failed: "down" };

export function StatusBadge({ status }) {
  return <Badge tone={STATUS_TONE[status] ?? "neutral"}>{status}</Badge>;
}

function Table({ head, children, minWidth = "min-w-[760px]" }) {
  return (
    <div className="overflow-x-auto">
      <table className={`w-full ${minWidth} text-sm`}>
        <thead>
          <tr className="border-b border-white/5 text-left text-xs uppercase tracking-wider text-slate-500">{head}</tr>
        </thead>
        <tbody className="divide-y divide-white/[0.04]">{children}</tbody>
      </table>
    </div>
  );
}

export function CryptoTable({ rows, showUser = false }) {
  if (rows.length === 0) return <EmptyState title="No trades yet">Buy your first coin from the Markets page.</EmptyState>;
  return (
    <Table
      head={
        <>
          <th className={th}>Type</th>
          <th className={th}>Coin</th>
          {showUser && <th className={th}>User</th>}
          <th className={`${th} text-right`}>Quantity</th>
          <th className={`${th} text-right`}>Price</th>
          <th className={`${th} text-right`}>Amount</th>
          <th className={th}>Date</th>
          <th className={th}>Reference</th>
        </>
      }
    >
      {rows.map((t) => {
        const coin = getCoin(t.coin);
        const buy = t.type === "purchase";
        return (
          <tr key={t.id} className="transition hover:bg-white/[0.02]">
            <td className={td}>
              <Badge tone={buy ? "up" : "down"}>{buy ? "Buy" : "Sell"}</Badge>
            </td>
            <td className={td}>
              <span className="flex items-center gap-2.5 font-medium text-white">
                {coin && <img className="h-6 w-6" src={coin.image} alt="" />}
                {coin?.name ?? t.coin}
              </span>
            </td>
            {showUser && <td className={`${td} text-slate-400`}>{t.userEmail}</td>}
            <td className={`${td} text-right tabular-nums`}>{formatQty(t.quantity)}</td>
            <td className={`${td} text-right tabular-nums text-slate-400`}>{formatInr(t.price)}</td>
            <td className={`${td} text-right font-semibold tabular-nums ${buy ? "text-rose-300" : "text-emerald-300"}`}>
              {buy ? "−" : "+"}
              {formatInr(t.amount)}
            </td>
            <td className={`${td} whitespace-nowrap text-slate-400`}>{formatDateTime(t.createdAt)}</td>
            <td className={`${td} font-mono text-xs text-slate-500`}>{t.reference}</td>
          </tr>
        );
      })}
    </Table>
  );
}

export function WalletTable({ rows, showUser = false, renderActions }) {
  if (rows.length === 0) return <EmptyState title="No wallet activity yet">Add funds to get started.</EmptyState>;
  return (
    <Table
      minWidth="min-w-[680px]"
      head={
        <>
          <th className={th}>Activity</th>
          {showUser && <th className={th}>User</th>}
          <th className={th}>Status</th>
          <th className={`${th} text-right`}>Amount</th>
          <th className={th}>Date</th>
          <th className={th}>Reference</th>
          {renderActions && <th className={th}>Action</th>}
        </>
      }
    >
      {rows.map((t) => {
        const add = t.type === "wallet_add";
        return (
          <tr key={t.id} className="transition hover:bg-white/[0.02]">
            <td className={td}>
              <span className="flex items-center gap-3">
                <span className={`flex h-8 w-8 items-center justify-center rounded-full ${add ? "bg-emerald-500/10 text-emerald-400" : "bg-amber-500/10 text-amber-300"}`}>
                  <svg viewBox="0 0 24 24" className={`h-4 w-4 ${add ? "" : "rotate-180"}`} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                    <path d="M12 19V5m0 14-5-5m5 5 5-5" />
                  </svg>
                </span>
                <span>
                  <span className="block font-medium text-white">{add ? "Added funds" : "Withdrawal"}</span>
                  {t.upiId && <span className="block text-xs text-slate-500">to {t.upiId}</span>}
                </span>
              </span>
            </td>
            {showUser && <td className={`${td} text-slate-400`}>{t.userEmail}</td>}
            <td className={td}>
              <StatusBadge status={t.status} />
            </td>
            <td className={`${td} text-right font-semibold tabular-nums ${add ? "text-emerald-300" : "text-slate-200"}`}>
              {add ? "+" : "−"}
              {formatInr(t.amount)}
            </td>
            <td className={`${td} whitespace-nowrap text-slate-400`}>{formatDateTime(t.createdAt)}</td>
            <td className={`${td} font-mono text-xs text-slate-500`}>{t.paymentId ?? t.reference}</td>
            {renderActions && <td className={td}>{renderActions(t)}</td>}
          </tr>
        );
      })}
    </Table>
  );
}

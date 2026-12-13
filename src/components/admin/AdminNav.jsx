"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { cx } from "../ui";

const ITEMS = [
  { tab: "users", label: "Users", icon: <path d="M16 19a4 4 0 0 0-8 0M12 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM20 19a3 3 0 0 0-3-3M17 10a2.5 2.5 0 1 0 0-5" /> },
  { tab: "transactions", label: "Trades", icon: <path d="M7 7h12l-3-3M17 17H5l3 3" /> },
  { tab: "withdrawals", label: "Wallet activity", icon: <path d="M3 7h18v12H3zM16 13h2" /> },
  { tab: "blog", label: "Blog", icon: <path d="M5 4h10l4 4v12H5zM9 12h6M9 16h6" /> },
];

export default function AdminNav() {
  const pathname = usePathname();
  const params = useSearchParams();
  const current = pathname.startsWith("/admin/dashboard/users") ? "users" : (params.get("tab") ?? "users");
  return (
    <nav className="no-scrollbar flex gap-1 overflow-x-auto lg:flex-col">
      {ITEMS.map((i) => (
        <Link
          key={i.tab}
          href={i.tab === "users" ? "/admin/dashboard" : `/admin/dashboard?tab=${i.tab}`}
          className={cx(
            "flex items-center gap-3 whitespace-nowrap rounded-xl px-3 py-2.5 text-sm font-medium transition",
            current === i.tab ? "bg-brand-500/15 text-white ring-1 ring-inset ring-brand-500/30" : "text-slate-400 hover:bg-white/5 hover:text-white",
          )}
        >
          <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
            {i.icon}
          </svg>
          {i.label}
        </Link>
      ))}
    </nav>
  );
}

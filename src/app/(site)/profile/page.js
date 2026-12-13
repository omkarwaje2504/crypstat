import Link from "next/link";
import { requireUser } from "@/lib/session";
import { getTransactions } from "@/lib/queries";
import ProfileDetail from "@/components/profile/ProfileDetail";
import UpdatePassword from "@/components/profile/UpdatePassword";
import Wallet from "@/components/profile/Wallet";
import { Container, PageHeader, cx } from "@/components/ui";

export const metadata = { title: "Profile" };

const TABS = [
  { id: "details", label: "Personal details", icon: <path d="M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zm-7 8a7 7 0 0 1 14 0" /> },
  { id: "wallet", label: "Wallet & transactions", icon: <path d="M3 7h18v12H3zM3 7l2-3h12l2 3M16 13h2" /> },
  { id: "password", label: "Password", icon: <path d="M6 11h12v9H6zM8 11V8a4 4 0 0 1 8 0v3" /> },
];

export default async function ProfilePage({ searchParams }) {
  const user = await requireUser();
  const { tab: rawTab } = await searchParams;
  const tab = TABS.some((t) => t.id === rawTab) ? rawTab : "details";
  const transactions = tab === "wallet" ? await getTransactions(user.id) : [];

  return (
    <Container className="space-y-8 py-10">
      <PageHeader eyebrow="Account" title={`Hi, ${user.firstName || "there"}`} description="Manage your personal details, wallet and security settings." />

      <nav className="no-scrollbar flex gap-1 overflow-x-auto border-b border-white/[0.06]">
        {TABS.map((t) => (
          <Link
            key={t.id}
            href={`/profile?tab=${t.id}`}
            className={cx(
              "-mb-px flex items-center gap-2 whitespace-nowrap border-b-2 px-4 py-3 text-sm font-medium transition",
              tab === t.id ? "border-brand-400 text-white" : "border-transparent text-slate-500 hover:text-slate-200",
            )}
          >
            <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
              {t.icon}
            </svg>
            {t.label}
          </Link>
        ))}
      </nav>

      {tab === "details" && <ProfileDetail user={JSON.parse(JSON.stringify(user))} />}
      {tab === "password" && <UpdatePassword />}
      {tab === "wallet" && <Wallet walletId={user.id} balance={Number(user.walletBalance)} transactions={JSON.parse(JSON.stringify(transactions))} />}
    </Container>
  );
}

import Dashboard from "@/components/dashboard/Dashboard";
import { requireUser } from "@/lib/session";
import { getHoldings } from "@/lib/queries";
import { COIN_IDS } from "@/lib/coins";

export const metadata = { title: "Dashboard" };

export default async function DashboardPage({ searchParams }) {
  const user = await requireUser();
  const holdings = await getHoldings(user.id);
  const { coin } = await searchParams;
  return (
    <Dashboard
      initialCoin={COIN_IDS.includes(coin) ? coin : "bitcoin"}
      wallet={Number(user.walletBalance)}
      holdings={Object.fromEntries(holdings.map((h) => [h.coin, Number(h.quantity)]))}
    />
  );
}

import Link from "next/link";
import Logo from "./Logo";

const cols = [
  { title: "Product", links: [["/dashboard", "Markets"], ["/profile?tab=wallet", "Wallet"], ["/register", "Create account"]] },
  { title: "Resources", links: [["/blog", "Blog"], ["/contact", "Support"]] },
  { title: "Company", links: [["/contact", "Contact"], ["/contact", "Privacy policy"]] },
];

export default function Footer() {
  return (
    <footer className="border-t border-white/[0.06] bg-ink-950">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-5 lg:px-8">
        <div className="space-y-4 md:col-span-2">
          <Logo />
          <p className="max-w-sm text-sm text-slate-500">
            Live crypto analytics and a simple INR wallet to put your analysis to work. Prices by CoinGecko.
          </p>
        </div>
        {cols.map((c) => (
          <div key={c.title}>
            <h3 className="text-sm font-semibold text-white">{c.title}</h3>
            <ul className="mt-4 space-y-2.5">
              {c.links.map(([href, label]) => (
                <li key={label}>
                  <Link href={href} className="text-sm text-slate-500 transition hover:text-slate-200">
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="border-t border-white/[0.06]">
        <div className="mx-auto flex max-w-7xl flex-col gap-2 px-4 py-6 text-xs text-slate-600 sm:flex-row sm:justify-between sm:px-6 lg:px-8">
          <p>&copy; {new Date().getFullYear()} Crypstat by Omkar Waje. All rights reserved.</p>
          <p>Crypto assets are volatile. Nothing here is financial advice.</p>
        </div>
      </div>
    </footer>
  );
}

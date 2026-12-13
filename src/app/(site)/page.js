/* eslint-disable @next/next/no-img-element -- remote CoinGecko icons */
import Image from "next/image";
import Link from "next/link";
import Footer from "@/components/Footer";
import Sparkline from "@/components/Sparkline";
import { Badge, Card, Change, Container, buttonClass } from "@/components/ui";
import { getSession } from "@/lib/session";
import { getMarketOverview } from "@/lib/coingecko";
import { getBlogPosts } from "@/lib/queries";
import { formatCompact, formatDate, formatInr } from "@/lib/format";
import pc from "@/assets/pc.png";

const FEATURES = [
  {
    title: "Bank-grade security",
    text: "Hashed passwords, signed sessions and every balance change runs inside a database transaction on the server.",
    icon: <path d="M12 3l7 3v5c0 4.5-3 8.5-7 10-4-1.5-7-5.5-7-10V6l7-3zm-3 9l2 2 4-4" />,
  },
  {
    title: "Instant trades",
    text: "Buy or sell by quantity or by rupee amount. Orders settle against your wallet at the live server price.",
    icon: <path d="M13 2 4 14h7l-1 8 9-12h-7l1-8z" />,
  },
  {
    title: "Deep analytics",
    text: "Price, market cap and volume charts from 24 hours to a full year, plus all-time highs, lows and sentiment.",
    icon: <path d="M3 3v18h18M7 15l4-4 3 3 5-6" />,
  },
];

const STEPS = [
  ["Create your account", "Sign up in under a minute with just your name and email."],
  ["Fund your wallet", "Top up your INR wallet securely through Razorpay."],
  ["Analyse and trade", "Study the charts, then buy or sell ten leading coins."],
];

async function safe(fn, fallback) {
  try {
    return await fn();
  } catch {
    return fallback;
  }
}

export default async function HomePage() {
  const [session, market, posts] = await Promise.all([getSession(), safe(getMarketOverview, []), safe(getBlogPosts, [])]);
  const ctaHref = session ? "/dashboard" : "/register";
  const top = market.slice(0, 4);

  return (
    <div className="overflow-x-hidden">
      {/* Hero */}
      <section className="relative isolate">
        <div className="bg-grid absolute inset-0 -z-10 [mask-image:radial-gradient(ellipse_at_top,black_30%,transparent_70%)]" />
        <div className="absolute left-1/2 top-0 -z-10 h-[520px] w-[900px] -translate-x-1/2 rounded-full bg-brand-600/25 blur-[120px]" />
        <div className="absolute right-0 top-40 -z-10 h-72 w-72 rounded-full bg-accent-400/15 blur-[100px]" />
        <Container className="grid items-center gap-14 pb-20 pt-16 lg:grid-cols-2 lg:pt-24">
          <div className="animate-fade-up space-y-7">
            <Badge tone="brand" className="normal-case">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-400" /> Live INR prices from CoinGecko
            </Badge>
            <h1 className="text-5xl font-bold leading-[1.05] sm:text-6xl">
              Read the market. <br />
              <span className="text-gradient">Trade with clarity.</span>
            </h1>
            <p className="max-w-xl text-lg text-slate-400">
              Crypstat puts market prices, market caps and every up and down of the crypto market on one screen, with a wallet to act on what you see.
            </p>
            <div className="flex flex-wrap gap-3">
              <Link href={ctaHref} className={buttonClass({ size: "lg" })}>
                {session ? "Open dashboard" : "Start for free"}
                <span aria-hidden>→</span>
              </Link>
              <Link href="/blog" className={buttonClass({ variant: "secondary", size: "lg" })}>
                Read market insights
              </Link>
            </div>
            <dl className="grid max-w-md grid-cols-3 gap-6 pt-4">
              {[
                ["10", "Top coins"],
                ["1Y", "Chart history"],
                ["₹0", "To sign up"],
              ].map(([v, l]) => (
                <div key={l}>
                  <dt className="text-xs text-slate-500">{l}</dt>
                  <dd className="font-display text-2xl font-bold text-white">{v}</dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="relative">
            <div className="absolute -inset-6 -z-10 rounded-[2rem] bg-gradient-to-tr from-brand-600/30 to-accent-400/20 blur-2xl" />
            <Image src={pc} alt="Crypstat dashboard on laptop and phone" priority className="h-auto w-full drop-shadow-2xl" />
            {top[0] && (
              <Card className="absolute -bottom-6 left-0 hidden w-60 p-4 shadow-2xl shadow-black/40 sm:block">
                <div className="flex items-center gap-3">
                  <img src={top[0].image} alt="" className="h-8 w-8" />
                  <div className="flex-1">
                    <p className="text-sm font-semibold text-white">{top[0].name}</p>
                    <p className="text-xs text-slate-500">{formatInr(top[0].price)}</p>
                  </div>
                  <Change value={top[0].change24h} className="text-xs" />
                </div>
                <Sparkline data={top[0].sparkline} className="mt-3 h-10 w-full" />
              </Card>
            )}
          </div>
        </Container>
      </section>

      {/* Ticker */}
      {market.length > 0 && (
        <div className="border-y border-white/[0.06] bg-ink-900/60 py-3">
          <div className="flex w-max animate-marquee gap-10 motion-reduce:animate-none" style={{ animationDuration: "60s" }}>
            {[...market, ...market].map((c, i) => (
              <span key={i} className="flex items-center gap-2 text-sm whitespace-nowrap">
                <img src={c.image} alt="" className="h-5 w-5" />
                <span className="font-semibold text-white">{c.symbol}</span>
                <span className="tabular-nums text-slate-400">{formatInr(c.price)}</span>
                <Change value={c.change24h} className="text-xs" />
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Market table */}
      <section className="py-20">
        <Container className="space-y-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-brand-300">Market overview</p>
              <h2 className="mt-2 text-3xl font-bold sm:text-4xl">Today&apos;s prices</h2>
            </div>
            <Link href={session ? "/dashboard" : "/login"} className={buttonClass({ variant: "secondary" })}>
              View all charts →
            </Link>
          </div>
          {market.length === 0 ? (
            <Card className="p-10 text-center text-slate-500">Live prices are temporarily unavailable. Please refresh in a minute.</Card>
          ) : (
            <Card className="overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full min-w-[720px] text-sm">
                  <thead>
                    <tr className="border-b border-white/5 text-left text-xs uppercase tracking-wider text-slate-500">
                      <th className="px-6 py-4 font-medium">#</th>
                      <th className="px-6 py-4 font-medium">Coin</th>
                      <th className="px-6 py-4 text-right font-medium">Price</th>
                      <th className="px-6 py-4 text-right font-medium">24h</th>
                      <th className="px-6 py-4 text-right font-medium">7d</th>
                      <th className="px-6 py-4 text-right font-medium">Market cap</th>
                      <th className="px-6 py-4 text-right font-medium">Last 7 days</th>
                    </tr>
                  </thead>
                  <tbody>
                    {market.map((c, i) => (
                      <tr key={c.id} className="border-b border-white/[0.04] transition last:border-0 hover:bg-white/[0.02]">
                        <td className="px-6 py-4 text-slate-500">{i + 1}</td>
                        <td className="px-6 py-4">
                          <Link href={session ? `/dashboard?coin=${c.id}` : "/login"} className="flex items-center gap-3">
                            <img src={c.image} alt="" className="h-7 w-7" />
                            <span className="font-semibold text-white">{c.name}</span>
                            <span className="text-xs text-slate-500">{c.symbol}</span>
                          </Link>
                        </td>
                        <td className="px-6 py-4 text-right font-medium tabular-nums text-white">{formatInr(c.price)}</td>
                        <td className="px-6 py-4 text-right"><Change value={c.change24h} /></td>
                        <td className="px-6 py-4 text-right"><Change value={c.change7d} /></td>
                        <td className="px-6 py-4 text-right tabular-nums text-slate-400">₹{formatCompact(c.marketCap)}</td>
                        <td className="px-6 py-4">
                          <Sparkline data={c.sparkline} className="ml-auto h-9 w-28" up={(c.change7d ?? 0) >= 0} />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>
          )}
        </Container>
      </section>

      {/* Features */}
      <section className="py-20">
        <Container>
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-brand-300">Why Crypstat</p>
            <h2 className="mt-2 text-3xl font-bold sm:text-4xl">Everything you need to trade smarter</h2>
          </div>
          <div className="mt-14 grid gap-6 md:grid-cols-3">
            {FEATURES.map((f) => (
              <Card key={f.title} className="group p-7 transition hover:border-brand-500/30 hover:bg-ink-800/80">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-brand-500/20 to-accent-400/10 ring-1 ring-brand-500/30">
                  <svg viewBox="0 0 24 24" className="h-6 w-6 text-brand-300" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                    {f.icon}
                  </svg>
                </div>
                <h3 className="mt-6 text-lg font-semibold">{f.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-400">{f.text}</p>
              </Card>
            ))}
          </div>
        </Container>
      </section>

      {/* Steps */}
      <section className="py-20">
        <Container className="grid gap-12 lg:grid-cols-2 lg:items-center">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-brand-300">How it works</p>
            <h2 className="mt-2 text-3xl font-bold sm:text-4xl">From sign-up to first trade in three steps</h2>
            <p className="mt-4 text-slate-400">No complicated order books. Pick a coin, enter a quantity or an amount, and you&apos;re done.</p>
          </div>
          <ol className="space-y-4">
            {STEPS.map(([title, text], i) => (
              <li key={title}>
                <Card className="flex gap-5 p-6">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/5 font-display text-lg font-bold text-gradient ring-1 ring-white/10">
                    {i + 1}
                  </span>
                  <div>
                    <h3 className="font-semibold">{title}</h3>
                    <p className="mt-1 text-sm text-slate-400">{text}</p>
                  </div>
                </Card>
              </li>
            ))}
          </ol>
        </Container>
      </section>

      {/* Latest posts */}
      {posts.length > 0 && (
        <section className="py-20">
          <Container className="space-y-10">
            <div className="flex items-end justify-between gap-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-brand-300">From the blog</p>
                <h2 className="mt-2 text-3xl font-bold sm:text-4xl">Market insights</h2>
              </div>
              <Link href="/blog" className="text-sm font-semibold text-brand-300 hover:text-brand-400">All posts →</Link>
            </div>
            <div className="grid gap-6 md:grid-cols-3">
              {posts.slice(0, 3).map((p) => (
                <Link key={p.id} href={`/blog/${p.slug}`} className="group">
                  <Card className="h-full overflow-hidden transition group-hover:border-brand-500/30">
                    <div className="aspect-[16/9] overflow-hidden">
                      <img src={p.image} alt="" className="h-full w-full object-cover transition duration-500 group-hover:scale-105" />
                    </div>
                    <div className="space-y-2 p-5">
                      <p className="text-xs text-slate-500">{formatDate(p.createdAt)}</p>
                      <h3 className="line-clamp-2 font-semibold group-hover:text-brand-300">{p.title}</h3>
                    </div>
                  </Card>
                </Link>
              ))}
            </div>
          </Container>
        </section>
      )}

      {/* CTA */}
      <section className="pb-24 pt-10">
        <Container>
          <div className="relative isolate overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-br from-brand-600/40 via-ink-850 to-ink-900 px-8 py-16 text-center sm:px-16">
            <div className="absolute -top-24 left-1/2 -z-10 h-64 w-[600px] -translate-x-1/2 rounded-full bg-brand-500/30 blur-3xl" />
            <h2 className="text-3xl font-bold sm:text-4xl">Be the hero of the crypto market</h2>
            <p className="mx-auto mt-4 max-w-xl text-slate-300">Join Crypstat today and start analysing the market with real-time data.</p>
            <Link href={ctaHref} className={buttonClass({ size: "lg", className: "mt-8" })}>
              {session ? "Go to dashboard" : "Create free account"}
            </Link>
          </div>
        </Container>
      </section>

      <Footer />
    </div>
  );
}

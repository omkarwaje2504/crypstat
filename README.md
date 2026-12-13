# Crypstat

Crypto market dashboard with a simulated INR wallet: live CoinGecko prices and charts, buy/sell against your wallet, profile, blog and an admin panel.

**Stack:** Next.js 16 (App Router, Turbopack) · React 19 · Tailwind CSS 4 · Neon Postgres · Drizzle ORM · cookie sessions (jose + bcrypt) · Razorpay (wallet top-ups)

## Setup

```bash
npm install
cp .env.example .env.local   # then fill in DATABASE_URL and SESSION_SECRET
npm run db:push              # create / update tables in Postgres
npm run create-admin -- you@example.com "a-strong-password"
npm run dev
```

## Environment

| Variable | Purpose |
| --- | --- |
| `DATABASE_URL` | Neon Postgres connection string |
| `SESSION_SECRET` | 32+ random chars, signs the login cookie |
| `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET` | Enables real wallet top-ups (orders are created and signatures verified on the server) |
| `DEMO_WALLET_TOPUP` | `true` = "Add Funds" credits instantly when Razorpay is not configured. Ignored in production. |
| `COINGECKO_API_KEY` | Optional CoinGecko demo key for higher rate limits |

## Structure

- `src/app/(site)` – public site and user pages (home, login, register, dashboard, profile, blog, contact)
- `src/app/admin` – admin sign-in and dashboard (users, trades, withdrawals, blog)
- `src/actions` – server actions; all money movement happens here inside DB transactions
- `src/db/schema.js` – tables: `users`, `holdings`, `transactions`, `blog_posts`
- `src/proxy.js` – redirects signed-out visitors away from protected pages

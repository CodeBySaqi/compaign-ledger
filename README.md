# Campaign Ledger v3.1 — Multi-Page App

A Google / Material-style **multi-account tracker** for campaign & booster profits (USDT),
now split into two clear sections — **Campaign** (the original tracker) and **Alpha**
(Binance Alpha toolkit: market, calendar, calculator, TGE archive — inspired by alphamalik.com).

## Sections & pages

**Campaign section** (the original tracker)
| Page | File | What it does |
| --- | --- | --- |
| Sign in | `index.html` | Auth gate (Supabase) or demo-mode entry |
| Dashboard | `dashboard.html` | Ticker, summary cards, Fear&Greed + BTC/ETH strip, airdrop feed, monthly P&L, best/worst, profit by category, booster pipeline, top accounts, community + subscribe |
| Campaigns | `campaigns.html` | Per-account or all-accounts ledger — **no invested tracking**, just fees, revenue & net profit; categories (incl. **Competition**), sortable columns, search, totals |
| Boosters | `boosters.html` | Booster campaigns — lock-up countdown, alerts, sortable columns |
| Overview | `overview.html` | Accounts ranked by net profit with share bars, sortable |
| Settings | `settings.html` | Theme, Binance API key, CSV export, JSON backup/restore, calculator, shortcuts, reset |

**Alpha section**
| Page | File | What it does |
| --- | --- | --- |
| Market | `market.html` | Live token price board (Binance public API, demo fallback), search, top movers, mini trend bars |
| Calendar | `calendar.html` | Daily P&L calendar — monthly grid, stats, per-day entries (alpha pts, participation, profit, loss, notes), 7/15/30d mini chart |
| Calculator | `calculator.html` | Alpha points calculator — trading + holding → points, Zero-Holding rule, reverse calculator, doubling table |
| TGE Archive | `tge.html` | Booster vesting / TGE events — Exclusive TGE / Prime Sale / PreTGE cards, ongoing countdowns, add/delete |

## Suggestion emails (FormSubmit)

The Suggestion page can email every submission to your inbox automatically — no backend needed:

1. In `config.js`, set `window.SUGGEST_EMAIL_TO = 'your@email.com'` and `window.SUGGEST_EMAIL_ENABLE = true` (both are already set to `saqlainsiyal397@gmail.com`).
2. Deploy / reload, then submit **one** test suggestion.
3. FormSubmit sends you a one-time **activation email** — click *Activate*.
4. From then on, every suggestion is emailed to you automatically.

Turn it off anytime by setting `SUGGEST_EMAIL_ENABLE = false`. Submissions are still stored locally / in Supabase as before.

## Binance API key (Settings → Binance API)

- Add your Binance **API key + secret** in Settings. Stored **locally** on your device (demo mode).
- **Public market data** (prices, market board, BTC/ETH strip) works **without a key** — it uses Binance's public endpoints directly. If they're unreachable, the app falls back to demo prices.
- **Private endpoints** (balances, orders) can't be called from a browser for security — they need a small server proxy. When you have one, add its URL to `config.js` as `PROXY_URL`.

## Database schema (Supabase SQL Editor)

New v3 tables (daily P&L, TGE events, suggestions, subscribers):

```sql
create table public.accounts ( ... );           -- as before
create table public.campaigns ( ... );          -- as before (incl. category)
create table public.boosters ( ... );           -- as before

create table public.daily_entries (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  date date not null,
  alpha_points integer default 0,
  participation integer default 0,
  profit numeric default 0,
  loss numeric default 0,
  notes text not null default '',
  created_at timestamptz not null default now()
);

create table public.tge_events (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  project text not null default '',
  token text not null default '',
  type text not null default 'Exclusive TGE',
  sale numeric default 0,
  ends_at timestamptz not null,
  created_at timestamptz not null default now()
);

create table public.suggestions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  category text not null default '',
  text text not null default '',
  name text,
  email text,
  filename text,
  rating integer,
  created_at timestamptz not null default now()
);

create table public.subscribers (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  email text not null,
  created_at timestamptz not null default now()
);

alter table public.daily_entries enable row level security;
alter table public.tge_events enable row level security;
alter table public.suggestions enable row level security;
alter table public.subscribers enable row level security;

create policy "own entries"  on public.daily_entries for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "own tge"      on public.tge_events  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "own sugg"     on public.suggestions for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "own subs"     on public.subscribers for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
```

## Files

```
campaign-ledger-v2/
├── index.html · dashboard.html · market.html · calendar.html · calculator.html
├── campaigns.html · boosters.html · tge.html · overview.html · suggestion.html · settings.html
├── config.js            # Supabase URL / anon key (+ optional PROXY_URL)
├── css/styles.css       # shared design system
├── js/common.js         # shared core (data, auth, theme, UI, market, calc…)
├── ALPHAMALIK-ANALYSIS.md  # audit of alphamalik.com (design reference)
├── FEATURES.md          # full feature roadmap
└── DEPLOY.md            # deployment guide
```

## Notes

- The anon key is **public by design** — data is protected by RLS policies, not the key.
- Live widgets (prices, sentiment) gracefully fall back to demo data when offline — the sandboxed preview has no network, so you'll see demo values there.
- CSV export includes categories; JSON backup/restore covers accounts, campaigns, boosters (calendar entries & TGE events are stored per-page/localStorage in demo mode).

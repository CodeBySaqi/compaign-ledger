# Campaign Ledger — Complete Feature Roadmap

Everything this app could become, organized by area.
Legend: ✅ built · 🔶 easy win · 🔷 medium build · ⭐ big/advanced

## Integrated as of v2.5 (2026-08-08)

Quick wins, analytics, and power tools now live in the app:

- ✅ Categories/tags per campaign + category filter chips + profit by category
- ✅ Win rate (% profitable), average ROI per account, overall ROI
- ✅ Monthly P&L (last 6 months)
- ✅ Best/worst campaigns leaderboards
- ✅ Projected unlock profit from locked boosters
- ✅ Lock-up countdown (days left) + 3-day alert banner
- ✅ Column sorting (campaigns, boosters, overview)
- ✅ Search across all accounts (scope toggle)
- ✅ Quick profit calculator + keyboard shortcuts (/ A B C ?)
- ✅ Fee % per account + CSV export with categories + JSON backup/restore

---

## 1. Core tracking (data layer)

| # | Feature | Status | Notes |
|---|---------|--------|-------|
| 1.1 | Multiple accounts (ledgers) | ✅ | add/rename/remove |
| 1.2 | Campaign CRUD (name, date, invested, fee, revenue) | ✅ | live Net Profit + ROI columns |
| 1.3 | Booster campaign CRUD | ✅ | Locked → Claimed / Missed |
| 1.4 | CSV export (all accounts) | ✅ | now includes Category |
| 1.5 | Categories / tags per campaign | ✅ | Airdrop, Staking, DeFi, L1/L2, Meme, Other |
| 1.6 | Wallet / source tracking | 🔶 | Binance Wallet, MetaMask, OKX, Bybit… |
| 1.7 | Multiple wallets per account | 🔷 | |
| 1.8 | Campaign templates | 🔷 | save & clone a project's setup |
| 1.9 | Campaign lifecycle status | 🔷 | Researching → Running → Completed → Archived |
| 1.10 | Notes / comments per row | 🔶 | free-text notes |

## 2. Money & multi-currency

| # | Feature | Status | Notes |
|---|---------|--------|-------|
| 2.1 | USDT as base currency | ✅ | |
| 2.2 | Multi-currency entries | 🔷 | convert to USDT at entry or live rate |
| 2.3 | Live FX / price lookup | 🔷 | CoinGecko / Binance API |
| 2.4 | Withdrawals & deposits ledger | 🔷 | real cash flow |
| 2.5 | Fee categories | 🔶 | entry vs gas vs tooling |
| 2.6 | Realized vs unrealized P&L | 🔷 | locked = unrealized until claimed |

## 3. Analytics & calculations

| # | Feature | Status | Notes |
|---|---------|--------|-------|
| 3.1 | Net profit, ROI, totals per account | ✅ | |
| 3.2 | Overall dashboard | ✅ | net, fees, invested, ROI, locked |
| 3.3 | Account ranking + share of profit | ✅ | |
| 3.4 | Monthly / quarterly P&L | ✅ | monthly last 6 months |
| 3.5 | Profit by category breakdown | ✅ | dashboard panel |
| 3.6 | Win rate | ✅ | dashboard card + ticker |
| 3.7 | Average ROI per account | ✅ | Overview column |
| 3.8 | Best / worst campaigns leaderboard | ✅ | dashboard |
| 3.9 | Cumulative profit over time (line chart) | 🔷 | |
| 3.10 | Monthly P&L bar chart | 🔷 | visual version |
| 3.11 | Sparklines on account chips | 🔷 | |
| 3.12 | Capital allocation / exposure chart | 🔷 | |
| 3.13 | Projected returns from locked boosters | ✅ | dashboard card + ticker |
| 3.14 | Fee drag analysis | ✅ | Fee % per account |
| 3.15 | Max drawdown / risk metrics | ⭐ | |
| 3.16 | Annualized return | ⭐ | |

## 4. Visualization & reports

| # | Feature | Status | Notes |
|---|---------|--------|-------|
| 4.1 | Embedded charts (SVG) | 🔷 | line + bar + donut |
| 4.2 | Heatmap calendar (GitHub-style) | 🔷 | color by daily profit |
| 4.3 | CSV import | 🔷 | round-trip with export |
| 4.4 | JSON backup / restore | ✅ | Settings |
| 4.5 | PDF / print-friendly report | 🔷 | |
| 4.6 | Weekly/monthly digest | 🔷 | |
| 4.7 | Tax helper (realized profit per year) | ⭐ | |

## 5. Booster / airdrop special features

| # | Feature | Status | Notes |
|---|---------|--------|-------|
| 5.1 | Lock-up end countdown | ✅ | days-left column + pipeline |
| 5.2 | TGE date tracking | 🔷 | |
| 5.3 | Task checklist per booster | 🔷 | |
| 5.4 | Alpha points target & progress | 🔶 | |
| 5.5 | Estimated reward calculator | 🔷 | |
| 5.6 | Vesting schedule | ⭐ | |
| 5.7 | Multiple wallets per booster | 🔷 | |
| 5.8 | Snapshot date reminders | 🔶 | |

## 6. Reminders & automation

| # | Feature | Status | Notes |
|---|---------|--------|-------|
| 6.1 | Lock-up end reminders | ✅ | in-app alert banner (≤3 days) |
| 6.2 | Browser notifications | 🔷 | Notification API |
| 6.3 | TGE / snapshot alerts | 🔷 | |
| 6.4 | Weekly summary email | ⭐ | needs a backend function |
| 6.5 | Telegram / WhatsApp push | ⭐ | via webhook |

## 7. UI & experience

| # | Feature | Status | Notes |
|---|---------|--------|-------|
| 7.1 | Dark / light toggle | ✅ | |
| 7.2 | Follow system theme | ✅ | Light / Dark / System |
| 7.3 | Accent color picker | 🔷 | |
| 7.4 | Column sorting | ✅ | click headers |
| 7.5 | Column visibility toggles | 🔷 | |
| 7.6 | Global search across all accounts | ✅ | scope toggle |
| 7.7 | Bulk select + delete rows | 🔷 | |
| 7.8 | Undo last edit | 🔷 | |
| 7.9 | Keyboard shortcuts | ✅ | / A B C ? |
| 7.10 | Compact / comfortable density | 🔶 | |
| 7.11 | Drag-and-drop reorder | 🔷 | |
| 7.12 | Onboarding tour | 🔷 | |
| 7.13 | Empty states & tooltips | ✅ | |
| 7.14 | PWA — installable + offline | 🔷 | service worker |
| 7.15 | Mobile app wrapper | ⭐ | |
| 7.16 | Print stylesheet | 🔶 | |
| 7.17 | Localization (Urdu, Arabic…) | ⭐ | |

## 8. Accounts & security

| # | Feature | Status | Notes |
|---|---------|--------|-------|
| 8.1 | Email/password auth | ✅ | Supabase |
| 8.2 | Row Level Security per user | ✅ | schema policies |
| 8.3 | Google / GitHub OAuth | 🔶 | Supabase config |
| 8.4 | Password reset flow | 🔶 | Supabase built-in |
| 8.5 | 2FA | 🔷 | TOTP |
| 8.6 | Delete account + wipe data | 🔷 | |
| 8.7 | Client-side encrypted notes | ⭐ | |

## 9. Sync & data safety

| # | Feature | Status | Notes |
|---|---------|--------|-------|
| 9.1 | Supabase cloud sync | ✅ | when configured |
| 9.2 | Demo / offline mode | ✅ | localStorage |
| 9.3 | Offline-first (works then syncs) | 🔷 | |
| 9.4 | Multi-device sync | ✅ | via Supabase |
| 9.5 | Automatic backups | 🔶 | |
| 9.6 | Recycle bin (soft delete) | 🔷 | |
| 9.7 | Change history / audit log | ⭐ | |

## 10. Collaboration & sharing

| # | Feature | Status | Notes |
|---|---------|--------|-------|
| 10.1 | Share read-only link | 🔷 | |
| 10.2 | Team workspace | ⭐ | |
| 10.3 | Activity feed | 🔷 | |
| 10.4 | Comments per campaign | 🔷 | |

## 11. Power tools

| # | Feature | Status | Notes |
|---|---------|--------|-------|
| 11.1 | Quick profit calculator | ✅ | toolbar + `C` |
| 11.2 | Monthly profit goals + progress | 🔷 | |
| 11.3 | Import Binance / exchange history | ⭐ | |
| 11.4 | API / webhook access | ⭐ | |
| 11.5 | Custom formulas per row | ⭐ | |

## Suggested next phase

**Phase 2 — charts & polish:** 3.9 cumulative profit line chart (SVG) · 3.10 monthly P&L bars · 3.11 sparklines · 4.1 embedded SVG charts · 7.3 accent color · 7.5 column visibility

**Phase 3 — automation & import:** 4.3 CSV import · 5.3 booster task checklists · 6.2 browser notifications · 9.6 recycle bin · 7.8 undo

**Phase 4 — advanced:** 8.3 OAuth · 5.6 vesting schedules · 4.5 PDF reports · 7.14 PWA offline · 10.1 share links · 3.15 risk metrics

# FitMove 💪 — platform prototype

FitMove is **not a calorie-and-workout app**. It is a fitness platform: a daily-behaviour member
app, portals for the coaches and businesses who serve those members, and an operations layer that
keeps the whole thing safe and measurable.

This repository is a working, zero-build prototype of that platform, plus the full specification
in [`docs/`](docs/README.md).

---

## Try it in 30 seconds

1. Open **`index.html`**.
2. Click **Explore with demo data** — this fills the app with 8 weeks of a realistic member.
3. Walk the primary nav: **Today → Food → Train → Progress → Community**.
4. Open **More** for My Plan, Discover, Learn, Coach chat, Reminders, Tools, Payments, Profile.
5. Use the **role switcher** in the header to open the **Instructor**, **Admin** and **Operations** portals.

Or click **Create my plan** for real onboarding on an empty account.

---

## What's inside

### Member app
| Module | Highlights |
|---|---|
| **Today** | The one screen that answers *"what should I do today?"* — a contextual next-action card, KPIs, progress preview, coach, community, one 3-minute lesson |
| **My Plan** | Trend weight, target *range*, milestone estimate, daily targets with the maths shown, calorie safety floor, milestone timeline |
| **Food** | Uzbek-first food database with **real portions** (small / standard / large / custom grams, homemade vs restaurant), fast logging, 7-day averages, contextual coach comment |
| **Train** | Programme sessions, set-by-set logger with previous performance, rest timer, PR detection, pain flag, exercise library, volume and strength analytics |
| **Progress** | Trend chart (raw dots + EMA), measurements, photo sessions, body view with two-date overlay, body-fat estimate **with method and confidence** |
| **Weekly check-in** | A decision engine that reviews logging, sleep and hunger *before* it ever cuts calories |
| **Community** | Feed, groups, challenges, FitPoints rewards, and a leaderboard that ranks **consistency — never kilograms lost** |
| **Discover** | Gyms, coaches, nutritionists, classes and events with filters, verified profiles and a *Request trial* lead flow |
| **Learn** | 5 tracks, 12 lessons, each with myth-vs-fact, an action, a quiz, sources, and a medical-review status |
| **Payments** | Plans, add-ons, promo codes, referrals, invoices, pause / cancel / refund |
| **Profile & privacy** | 10 separate revocable consents, an access log, JSON export, hard delete |

### Portals
- **Instructor** — dashboard, filterable client table, **Client 360** (9 tabs), check-in queue, earnings, and a **coach copilot that drafts but never sends**. Body tabs respect the member's grant.
- **Admin** — activation funnel, users table with **masked, permission-gated, audited** body data, retention cohorts, rule-based churn scoring, programme outcomes, a coach scorecard that excludes kilograms lost, moderation queue, hash-chained audit log.
- **Operations** — uptime, latency percentiles, database and restore-test status, queues, payment providers with business impact, AI **cost per feature**, storage, security.

### Kept from Phase 0
26 recipes · 8 programmes · Coach Vita (offline brain, auto-upgrades to real AI) · water and workout reminders with browser notifications · BMI and calorie calculators.

---

## Specification

The whole platform is written up in [`docs/`](docs/README.md) — 20 documents covering the six
products, all 20 member modules, the coaching, partner, corporate, admin and operations portals,
analytics and churn, payments, health integrations, Uzbekistan localisation, the data model and
RBAC matrix, safety and privacy, the MVP scope for the first 100 users, and the phased roadmap.

Start with [`docs/00-platform-overview.md`](docs/00-platform-overview.md).
For exactly what is built versus specified, see
[`docs/19-implementation-status.md`](docs/19-implementation-status.md).

Three rules from that spec shape a lot of this code:

> **Never diagnose.** The app educates about stress, sleep and recovery. It does not infer a
> medical condition from behaviour, photographs or body shape.
>
> **Rank consistency, not thinness.** No leaderboard ranks weight lost, calories eaten or body fat.
>
> **Body data is the most sensitive data in the product.** Photos are private by default, coach
> access is a separate consent, and every privileged read is audited.

---

## How to run it

### Option A — Just open it (zero setup) ✅
Double-click **`index.html`**. Everything works offline, including the coach.

> For browser notifications, serve over `http://` rather than `file://`:
> ```
> python -m http.server 5500
> ```
> then open http://localhost:5500

### Option B — With a real AI coach ⚡
```bash
cd server
npm install
# PowerShell:
$env:ANTHROPIC_API_KEY="sk-ant-your-key"
npm start
```
Open **http://localhost:8787** — Coach Vita auto-detects the backend.

### Option C — Deploy to Cloudflare Pages ☁️
Static files plus a serverless coach. See **[`DEPLOY.md`](DEPLOY.md)**. Add `ANTHROPIC_API_KEY`
as a secret and the real AI coach turns on with no code changes.

---

## Demo script for the investor (5 minutes)

1. **Hook:** "Half your new members quit within six months. Nothing keeps them going between gym
   visits — and nothing gives you data on who is about to leave."
2. Load demo data. Show **Today**: *"Day 44. Log dinner — 620 kcal left."* One screen, one action.
3. Show **Food**: search *osh*, pick a **large restaurant serving**. "Global apps guess this. We ask."
4. Show **Progress → Body view**: overlay week 0 against week 8, and point at the confidence label.
   "We never claim a body-fat number is medical truth."
5. Switch to the **Instructor portal** → a client flagged for pain → **Client 360**. Then open a
   client who has not granted body access: "assigning a coach does not unlock photos."
6. Switch to **Admin** → retention cohorts and churn risk. Click the masked weight column:
   it demands a reason and writes an audit row the member can read.
7. **The ask:** one club, 100 members, eight weeks — and the retention numbers come from this dashboard.

---

## Project structure

```
fitness_chatbot/
├── docs/                  ← the platform specification (start at docs/README.md)
├── PLAN.md                ← phased business plan / investor pitch
├── FABLE_BRIEF.md         ← original design brief
├── DEPLOY.md              ← Cloudflare Pages deployment
├── index.html             ← the app shell + static views
├── _headers               ← caching / security headers
├── assets/
│   ├── css/styles.css       original design system
│   ├── css/platform.css     platform components
│   └── js/
│       ├── core/            state + plan maths, UI helpers/charts, router & shell
│       ├── data/            foods, exercises, lessons, venues, community, portal demo data
│       ├── modules/         member modules
│       └── portals/         instructor, admin, operations
├── functions/api/chat.js  ← serverless AI coach (Cloudflare Pages Function)
└── server/                ← optional Node backend for the same endpoint
```

## Tech

Plain HTML/CSS/JavaScript — no build step, no framework, no dependencies, runs from a file.
All member state lives in `localStorage` behind `assets/js/core/state.js`, which is the single
seam a real API replaces; its shape already matches the data model in
[`docs/15-data-model-permissions.md`](docs/15-data-model-permissions.md).
Charts are hand-rolled SVG, so nothing is fetched from a CDN at runtime.

---
*Platform prototype. Built to start a movement — and to survive becoming a business.*

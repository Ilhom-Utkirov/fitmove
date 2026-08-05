# FitMove 💪 — platform prototype

FitMove is **not a calorie-and-workout app**. It is a fitness platform: a daily-behaviour member
app, portals for the coaches and businesses who serve those members, and an operations layer that
keeps the whole thing safe and measurable.

This repository is a working, zero-build prototype of that platform, plus the full specification
in [`docs/`](README.md).

---

## Try it in 30 seconds

```bash
python -m http.server 5500
```

Then open **http://localhost:5500** and:

1. Sign in with the demo account — **`demo@fitmove.uz`** / **`demo1234`**
   (the sign-in page has a **Use** button that fills it in for you).
2. Click **Explore with demo data** — this fills the app with 8 weeks of a realistic member.
3. Walk the primary nav: **Today → Food → Train → Progress → Community**.
4. Open **More** for My Plan, Discover, Learn, Coach chat, Reminders, Tools, Payments, Profile.
5. Sign out and sign back in as **`coach@fitmove.uz`** or **`admin@fitmove.uz`**
   (both `fitmove123`) to land straight in the Instructor or Admin portal.

Or **Create an account** for real onboarding on an empty account.

### Accounts

| Email | Password | Opens |
|---|---|---|
| `demo@fitmove.uz` | `demo1234` | The member app |
| `aziz@example.com` | `fitmove123` | The member app |
| `coach@fitmove.uz` | `fitmove123` | Instructor portal |
| `admin@fitmove.uz` | `fitmove123` | Admin portal |
| `ops@fitmove.uz` | `fitmove123` | Operations console |

They live in [`data/users.csv`](../data/users.csv) — one row per person, with a SHA-256 hash
instead of the password. Anyone who signs up through the site is stored in the browser.

> **This is prototype authentication, not security.** The check runs in the browser and the
> hash is plain SHA-256, so it keeps honest people on their own account and nothing more.
> [`docs/guides/data-guide.md`](guides/data-guide.md#6-how-passwords-work-here) says exactly what would have
> to change before real members use it.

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

The whole platform is written up in [`docs/`](README.md) — hands-on guides (the Studio,
programme tasks, images, deploy) plus 20 specification documents covering the six
products, all 20 member modules, the coaching, partner, corporate, admin and operations portals,
analytics and churn, payments, health integrations, Uzbekistan localisation, the data model and
RBAC matrix, safety and privacy, the MVP scope for the first 100 users, and the phased roadmap.

Start with [`docs/spec/00-platform-overview.md`](spec/00-platform-overview.md).
For exactly what is built versus specified, see
[`docs/spec/19-implementation-status.md`](spec/19-implementation-status.md).

Three rules from that spec shape a lot of this code:

> **Never diagnose.** The app educates about stress, sleep and recovery. It does not infer a
> medical condition from behaviour, photographs or body shape.
>
> **Rank consistency, not thinness.** No leaderboard ranks weight lost, calories eaten or body fat.
>
> **Body data is the most sensitive data in the product.** Photos are private by default, coach
> access is a separate consent, and every privileged read is audited.

---

## The database

All the content — recipes, exercises, programmes, foods, gyms, lessons, accounts — lives in
**[`data/`](guides/data-guide.md)** as CSV tables. Not in the code.

```
data/recipes.csv   →   edit a cell   →   refresh the browser   →   it is live
```

No deploy, no CMS, no developer. A nutritionist can fix a portion size in Excel. That
folder has [its own guide written for someone who has never seen a database
before](guides/data-guide.md) — what a CSV is, the five rules, every column explained, and a
full walkthrough of adding a recipe.

The same tables can come from **three** places, and the app tries them in this order:

| Source | When | Setup |
|---|---|---|
| A published **Google Sheet** | The team edits together | Paste the sheet id — [2 minutes](guides/data-guide.md#7-using-a-google-sheet-instead) |
| **`data/*.csv`** | The normal case | None — it just works |
| The built-in JS arrays | A CSV is missing or you opened the file off disk | None |

It never hard-fails: a broken table falls through to the next source rather than showing a
blank page. Run `Db.status()` in the browser console to see which one won.

The Python backend reads the very same files
([`backend/app/stores/csvfiles.py`](../backend/app/stores/csvfiles.py)), so the API and the
browser can never disagree about what a recipe is.

---

## Photography

Every recipe, exercise, programme and gym card carries a real photograph, in
[`assets/images/`](../assets/images/). The path is a column in the CSV, so swapping a picture
is a text edit — and a row with no picture falls back to its emoji and still looks
deliberate.

The images were fetched from [Openverse](https://openverse.org) (Flickr and Wikimedia
Commons), filtered to licences that allow commercial use, by
[`scripts/get-images.js`](../scripts/get-images.js). Every photographer is credited in
[`docs/guides/image-credits.md`](guides/image-credits.md), which CC-BY requires. To refresh
them: `node scripts/get-images.js --force`.

---

## How to run it

### Option A — A static server (zero setup) ✅
```bash
python -m http.server 5500
```
Open **http://localhost:5500**. Everything works offline, including the coach.

> Opening `index.html` straight off disk also works, but browsers block `file://` pages
> from reading local files — so you get the built-in content instead of `data/*.csv`, and
> the seeded demo accounts are unavailable (sign-up still works). Serve it over http and
> you get the real thing.

### Option B — With the Python backend 🐍
```bash
cd backend
python -m venv .venv && .venv\Scripts\Activate.ps1   # macOS/Linux: source .venv/bin/activate
pip install -r requirements.txt
python run.py
```
Open **http://localhost:8787** — one process serves the app, the API and the CSV database.
See [`docs/guides/backend-guide.md`](guides/backend-guide.md).

### Option C — With a real AI coach ⚡
```bash
cd server
npm install
# PowerShell:
$env:ANTHROPIC_API_KEY="sk-ant-your-key"
npm start
```
Open **http://localhost:8787** — Coach Vita auto-detects the backend.

### Option D — Deploy to Cloudflare Pages ☁️
Static files plus a serverless coach. See **[`docs/guides/deploy.md`](guides/deploy.md)**. Add `ANTHROPIC_API_KEY`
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
├── data/                  ← THE DATABASE — CSV tables + a guide for beginners
│   ├── README.md            how to edit it without breaking it
│   ├── recipes.csv          26 recipes
│   ├── exercises.csv        14 exercises with coaching notes
│   ├── programmes.csv       8 programmes  +  programme_blocks.csv (their sections)
│   ├── foods.csv            60 foods with real portions
│   ├── venues.csv  lessons.csv  tracks.csv  challenges.csv
│   ├── users.csv            accounts (SHA-256 hashes, never passwords)
│   └── make-password.js     generates a hash so you can add a user by hand
├── docs/                  ← the platform specification (start at docs/README.md)
├── backend/               ← FastAPI service: same CSVs, plus the AI coach
├── scripts/get-images.js  ← re-fetches the photography from Openverse
├── index.html             ← the app shell + static views
├── login.html             ← sign in
├── signup.html            ← create an account
├── assets/
│   ├── css/               styles.css · platform.css · auth.css
│   ├── images/            recipes/ exercises/ programmes/ venues/ pages/ + CREDITS.md
│   └── js/
│       ├── core/          state + plan maths, UI/charts, db (CSV reader), auth, api, shell
│       ├── data/          built-in fallback copies of the content tables
│       ├── modules/       member modules
│       └── portals/       instructor, admin, operations
├── functions/api/chat.js  ← serverless AI coach (Cloudflare Pages Function)
└── server/                ← optional Node backend for the same endpoint
```

## Tech

Plain HTML/CSS/JavaScript — no build step, no framework, no runtime dependencies.
The CSV parser, the SHA-256 used for passwords and every chart are hand-rolled, so nothing
is fetched from a CDN and there is no supply chain to audit.

Member state lives in `localStorage` behind `assets/js/core/state.js`, which is the single
seam a real API replaces; its shape already matches the data model in
[`docs/spec/15-data-model-permissions.md`](spec/15-data-model-permissions.md). Content comes
through `assets/js/core/db.js`, and the column names in `data/*.csv` are already the column
names a SQL table would use — so moving to Postgres is a copy, not a redesign.

---
*Platform prototype. Built to start a movement — and to survive becoming a business.*

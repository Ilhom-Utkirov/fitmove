# 20 — Backend & hosting

Two questions this document answers:

1. **Can FitMove run on Cloudflare, deployed from GitHub, with no server — and with Postgres?**
   → **Yes to all of it.** See [The serverless answer](#the-serverless-answer).
2. **Can Google Sheets be the database?**
   → **For content, yes and you should. For member health data, no — not past the pilot.**
   See [Google Sheets as the database](#google-sheets-as-the-database).

## The recommendation in one table

| Data | Where | Why |
|---|---|---|
| Reference content — foods, exercises, lessons, venues, challenges | **Google Sheets** | Your nutritionist edits it without a deploy. This is Sheets at its best. |
| Member data — profile, plan, logs, body measurements | **Cloudflare D1** (or Postgres via Neon/Supabase) | Transactions, row-level access control, indexes, audit rows |
| Progress photos & scans | **Cloudflare R2** + short-lived signed URLs | Never in a database, never in a spreadsheet |
| Sessions & rate limits | **Cloudflare KV** | Cheap, edge-local |

Sheets and a real database are not competing — they hold different things. The Python
backend in [`backend/`](../guides/backend-guide.md) implements the Sheets half today, behind an
interface (`backend/app/stores/`) that a Postgres store slots into without touching a router.

---

## The serverless answer

**Yes — GitHub → Cloudflare Pages, no server, and Postgres is available.** Concretely:

| Layer | What you use | Notes |
|---|---|---|
| Static site | **Cloudflare Pages**, connected to the GitHub repo | Deploys on push. This app needs *no build step* — the repo root is the output. |
| API | **Pages Functions** (`functions/api/*.js`) | Already how `functions/api/chat.js` works. Serverless; nothing to run or patch. |
| Database | **Cloudflare D1** — serverless SQLite, native binding, generous free tier | Simplest option. Real SQL, real transactions, edge-local reads. |
| Database (alt) | **Postgres via [Neon](https://neon.tech) or [Supabase](https://supabase.com)** | See the caveat below — this is the part people get wrong. |
| File storage | **R2** | Progress photos, with signed URLs. S3-compatible. |
| Sessions / rate limits | **KV** | |
| Secrets | Pages **environment variables** (marked Secret) | Already how `ANTHROPIC_API_KEY` works. |
| Cron | **Cloudflare Cron Triggers** | Weekly check-in reminders, churn scoring, retention jobs. |

### The Postgres caveat

Workers and Pages Functions don't run Node's TCP stack the way a normal server does, so you
**cannot** simply `npm install pg` and open a socket to a Postgres host. Three routes that do work:

1. **Neon's serverless driver** — `@neondatabase/serverless` speaks Postgres over HTTP/WebSocket.
   Drop-in for most query code, works in Workers today. **Simplest path to real Postgres.**
2. **Supabase** — query over PostgREST or `supabase-js`. Plain HTTP, plus auth and storage
   in the same product if you want them.
3. **Cloudflare Hyperdrive** + `node-postgres` with the `nodejs_compat` flag — connection
   pooling in front of any Postgres. Availability depends on your Cloudflare plan; check
   before you design around it.

So: *"Cloudflare + GitHub + Postgres, no server"* — **yes**, via route 1 or 2.

### But start with D1

For this product, at this stage, **D1 is the better first choice**: it's a native binding
(no connection strings, no extra vendor), it's SQL so the schema in
[`docs/spec/15-data-model-permissions.md`](15-data-model-permissions.md) ports directly, and there
is no cold-start penalty on a Worker. Move to Postgres when you actually need something D1
lacks — heavy concurrent writes, Postgres-specific extensions, or a data team that wants to
plug in existing tooling.

### What you give up going serverless

Worth knowing before you commit:

- **No long-running processes.** Body-scan processing, video transcoding, and batch report
  generation need Queues + Cron Triggers, not a background thread.
- **Execution time limits per request.** Fine for CRUD, not for a 30-second AI pipeline —
  stream, or hand the work to a queue.
- **No filesystem.** Everything is R2 or D1.
- **The Python backend in this repo does not run on Cloudflare.** Pages Functions are
  JavaScript. Keep the Python service for local development, the Sheets integration and
  internal tooling, and port the endpoints to `functions/api/*.js` for production. The
  contract is small and documented — that port is a day of work, not a rewrite.

### Migration path

```
Now            index.html + localStorage                        (works offline, no backend)
Pilot          + Python backend + Google Sheets                 (backend/, this repo)
Production     + Cloudflare Pages Functions + D1 + R2           (from GitHub, no server)
Scale          swap D1 → Neon/Supabase Postgres if you need it  (one store file)
```

Nothing in the front end changes across those steps. `assets/js/core/state.js` is the only
place the app reads or writes data, and `assets/js/core/api.js` is the only place it talks to
a server.

---

## Google Sheets as the database

### Where it genuinely wins

- **Non-technical editing.** A nutritionist adds *norin*, fixes an osh portion, or updates a
  lesson's medical-review date — no deploy, no CMS to build. For a pilot this is worth real money.
- **Zero infrastructure.** No migrations, no backups to configure, no hosting bill.
- **Review is free.** Your coach can eyeball 100 members' adherence in a spreadsheet they
  already know how to use.

### Where it breaks

| Limit | Consequence |
|---|---|
| ~60 requests/minute/user, ~300/minute/project | 100 members opening the app at 07:00 will hit the quota |
| 10 million cells per spreadsheet | A year of food logs for a few thousand members reaches it |
| No transactions | Two writes at once can interleave and corrupt a row |
| No row-level access control | Anyone with sheet access sees **every** member's body data |
| No audit trail | You cannot satisfy the audited-privileged-read rule in [`docs/15`](15-data-model-permissions.md) |
| 300–800 ms per API call | Every read is slow; caching is mandatory, and caching means staleness |
| No real indexes | Filtering means reading the whole tab into memory |

The access-control row is the one that actually decides it. [`docs/spec/16-safety-privacy.md`](16-safety-privacy.md)
requires that body photos and measurements be visible only to a professional the member has
explicitly granted, with every read logged. **A spreadsheet cannot express that.** Sharing the
sheet with a coach shares every member in it.

### The verdict

> Use Sheets for **content** permanently. Use it for **member data** for the first pilot only,
> and treat it as a deadline: migrate before you have members whose privacy you have promised
> to protect.

Two things in this repo make that migration cheap: `backend/app/stores/` is a four-method
interface, and the sheet's column names are already the intended SQL column names — so the
move is a copy, not a re-model.

---

## Suggested D1 schema (Phase 1)

The subset that matters, from [`docs/spec/15-data-model-permissions.md`](15-data-model-permissions.md).
Column names match the Sheets tabs so the pilot data ports directly.

```sql
CREATE TABLE member (
  member_id        TEXT PRIMARY KEY,
  name             TEXT,
  age              INTEGER,
  sex              TEXT,
  height_cm        REAL,
  start_weight_kg  REAL,
  activity         REAL,
  goal             TEXT,
  experience       TEXT,
  district         TEXT,
  language         TEXT DEFAULT 'en',
  coach_id         TEXT,
  created_at       TEXT NOT NULL,
  deleted_at       TEXT
);

CREATE TABLE plan (
  member_id        TEXT PRIMARY KEY REFERENCES member(member_id),
  start_date       TEXT NOT NULL,
  target_weight_kg REAL,
  pace_kg_week     REAL,
  programme_id     TEXT,
  training_days    TEXT,          -- JSON array
  override_kcal    INTEGER
);

CREATE TABLE weight_log (
  id         INTEGER PRIMARY KEY AUTOINCREMENT,
  member_id  TEXT NOT NULL REFERENCES member(member_id),
  date       TEXT NOT NULL,
  kg         REAL NOT NULL,
  source     TEXT NOT NULL,       -- scale | smart scale | manual | clinic
  UNIQUE(member_id, date)
);

CREATE TABLE food_log (
  id         INTEGER PRIMARY KEY AUTOINCREMENT,
  member_id  TEXT NOT NULL REFERENCES member(member_id),
  date       TEXT NOT NULL,
  meal       TEXT NOT NULL,
  food_id    TEXT,
  name       TEXT NOT NULL,
  portion    TEXT,
  grams      REAL,
  kcal       INTEGER NOT NULL,    -- stored, not derived: correcting a food later
  p REAL, c REAL, f REAL, fibre REAL,   -- must not rewrite history
  method     TEXT DEFAULT 'search',
  logged_at  TEXT
);
CREATE INDEX food_log_member_date ON food_log(member_id, date);

-- Consent is per scope and revocable. Assigning a coach does NOT grant body access.
CREATE TABLE share_grant (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  member_id     TEXT NOT NULL REFERENCES member(member_id),
  grantee_id    TEXT NOT NULL,
  grantee_role  TEXT NOT NULL,    -- instructor | nutritionist
  scope         TEXT NOT NULL,    -- body_data | body_media | nutrition_logs | ...
  granted_at    TEXT NOT NULL,
  revoked_at    TEXT
);
CREATE INDEX share_grant_lookup ON share_grant(member_id, grantee_id, scope);

-- Append-only, hash-chained. Every non-owner read of body data writes a row.
CREATE TABLE audit_log (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  actor_id    TEXT NOT NULL,
  actor_role  TEXT NOT NULL,
  action      TEXT NOT NULL,      -- body_media:read | consent_changed | ...
  subject_id  TEXT,
  reason      TEXT,
  occurred_at TEXT NOT NULL,
  hash_prev   TEXT,
  hash        TEXT NOT NULL
);
```

Build `share_grant` and `audit_log` in the **first** migration, not the fifth. Retrofitting
consent onto existing body data is the expensive mistake this whole document exists to avoid.

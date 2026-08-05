# FitMove Python backend

A small FastAPI service that gives the prototype a real backend: **the CSV database in
`data/`** (or a **Google Sheet**), a **Coach Vita** endpoint powered by Claude, and
coach/admin views computed server-side so the app and the dashboards can never disagree.

It runs with **zero configuration** — no sheet, no API key, no database server. Out of the
box it reads and writes the same [`data/*.csv`](../guides/data-guide.md) files the browser uses,
so a fresh clone has real, persistent data.

---

## Run it

```bash
cd backend
python -m venv .venv
# Windows PowerShell:  .venv\Scripts\Activate.ps1
# macOS / Linux:       source .venv/bin/activate
pip install -r requirements.txt
python run.py
```

Then open:

| URL | What |
|---|---|
| http://localhost:8787/ | the whole FitMove app, served by this backend |
| http://localhost:8787/api/health | store + AI status |
| http://localhost:8787/docs | interactive API docs (Swagger) |

With no configuration you get the **CSV store** and the **offline coach**. Everything below
is optional.

---

## 1. The store

Three implementations of the same four methods (`app/stores/`). The first one that is
available wins:

| Store | When it is used | Persists? |
|---|---|---|
| `sheets` | `FITMOVE_SHEET_ID` + credentials are set | Yes, in Google Sheets |
| **`csv`** | **the default** | **Yes, in `data/*.csv`** |
| `memory` | the data folder is unusable | No |

`/api/health` tells you which one you got.

### The CSV store

Content tables (`recipes`, `exercises`, `foods`, …) are committed to the repository. Member
tables (`members`, `weights`, `food_log`, …) are created on first write and are **gitignored** —
they hold personal data.

Writes go to a temp file and are then renamed, so a crash cannot leave half a table behind.
Files are UTF-8 with a BOM and CRLF endings, because the people editing them use Excel.

Its real limit is **concurrent editing**, not scale: two people cannot edit `foods.csv` at
once the way they can share a spreadsheet. That is the reason to move to Sheets — not
performance, which is far better here.

---

## 2. Google Sheets as the database

1. [Google Cloud console](https://console.cloud.google.com/) → create a project.
2. **APIs & Services → Library → enable "Google Sheets API"**.
3. **APIs & Services → Credentials → Create credentials → Service account.**
4. Open the service account → **Keys → Add key → Create new key → JSON** → download.
5. Save it as `backend/service-account.json` (already gitignored).
6. Create a Google Sheet. **Share it with the service account's `client_email`**
   (it's inside the JSON) as an **Editor**. This step is the one everyone forgets —
   without it you get a 403 and the backend falls back to the in-memory store.
7. Copy the sheet id from the URL:
   `https://docs.google.com/spreadsheets/d/`**`THIS_PART`**`/edit`
8. `cp .env.example .env` and set `FITMOVE_SHEET_ID`.
9. Create the tabs and copy `data/*.csv` up into them:

```bash
python scripts/init_sheet.py                  # create every tab with its header row
python scripts/init_sheet.py --seed           # also copy data/*.csv into them
python scripts/init_sheet.py --seed --force   # replace tabs that already have rows
```

Restart. `/api/health` should now report `"store": "sheets"`.

> The browser can read a **published** Sheet directly, with no backend and no service
> account at all — see [`docs/guides/data-guide.md`](../guides/data-guide.md#7-using-a-google-sheet-instead).
> You only need the steps above if you want the app to *write* member data back.

### The tabs

| Tab | Holds | Who edits it |
|---|---|---|
| `members` | One row per member: profile, plan, consents, points | The app |
| `weights`, `measures`, `photos` | Body data. **`photos` stores dates and notes only — never images.** | The app |
| `food_log`, `workouts`, `habits`, `checkins` | Daily logs | The app |
| `leads`, `support` | Trial requests, support tickets | The app; your team works them |
| `users` | Accounts — email, role, password **hash** | Your team |
| `foods`, `exercises`, `recipes`, `programmes`, `programme_blocks`, `tracks`, `lessons`, `venues`, `challenges` | Reference content | **Your team, by hand** |

That split is the real reason to use Sheets: a nutritionist can add a local dish or fix a
portion size in the `foods` tab and it appears in the app on the next load — no deploy, no CMS.

Every column is explained in [`docs/guides/data-guide.md`](../guides/data-guide.md#4-column-reference).
Lists go in one cell separated by `|`; `portions` and `variants` accept either JSON or a
compact form:

```
Small serving:250 | Standard serving:350:d | Large serving:450
Homemade:1 | Restaurant:1.2
```

(`:d` marks the default. `1.2` means "20% more calories".)

---

## 3. Coach Vita (real AI)

```bash
# in backend/.env
ANTHROPIC_API_KEY=sk-ant-...
ANTHROPIC_MODEL=claude-opus-5
```

Get a key at [console.anthropic.com](https://console.anthropic.com). The browser probes
`GET /api/chat` on load and switches from the offline coach automatically.

The system prompt sets hard boundaries that match [`docs/spec/16-safety-privacy.md`](../spec/16-safety-privacy.md):
no diagnosis, no cortisol claims, a calorie floor, and a doctor referral for injuries,
pregnancy, diabetes or medication.

**Model settings, and why:** thinking is on by default on Claude Opus 5 and `max_tokens`
caps thinking *plus* reply — so a short coach answer can get truncated mid-sentence. A chat
reply is not a reasoning task, so `chat.py` disables thinking and runs at `effort: "low"`:
faster, cheaper, and never truncated.

---

## 4. Connect the front end

The app is local-only until you point it at the API. In the browser console:

```js
localStorage.setItem('fitmove_api_base', 'http://localhost:8787')
```

Reload. You should see a "Backend connected" toast, and **Profile → My data → Backend**
shows the store, the AI status and your member id.

Serving the app *from* the backend (http://localhost:8787/) needs no configuration at all —
same origin is detected automatically.

What the bridge does ([`assets/js/core/api.js`](../../assets/js/core/api.js)):

1. **content** — replaces foods/exercises/lessons/venues/challenges from the sheet
2. **pull** — restores your member state on boot
3. **push** — syncs changes back, debounced 4 s

Every step fails silently. A broken backend must never break the member's day.

---

## API

| Method | Path | Notes |
|---|---|---|
| `GET` | `/api/health` | Store kind, AI status, tab list |
| `GET` | `/api/chat` | Coach health probe (the browser uses this) |
| `POST` | `/api/chat` | `{message, history?}` → `{reply}` |
| `GET` | `/api/content` | Row counts per content tab |
| `GET` | `/api/content/{kind}` | `foods` `exercises` `recipes` `programmes` `tracks` `lessons` `venues` `challenges` (programmes arrive with their blocks joined in) |
| `GET` | `/api/members/{id}` | Assembled member state (404 = nothing stored) |
| `PUT` | `/api/members/{id}` | Full sync of the state object |
| `POST` | `/api/members/{id}/logs/{tab}` | Append rows — the cheap, scalable write path |
| `POST` | `/api/members/{id}/leads` | "Request trial" lead |
| `POST` | `/api/members/{id}/support` | Support ticket |
| `GET` | `/api/admin/members` | Client list with adherence + churn risk (`?risk=High`) |
| `GET` | `/api/admin/metrics` | Aggregates only — never individual body data |
| `GET` | `/api/admin/leads` | Lead list |
| `GET` | `/api/coach/{coach_id}/clients` | That coach's clients only |

Set `FITMOVE_API_TOKEN` in `.env` to require `Authorization: Bearer <token>` on
`/api/admin/*` and `/api/coach/*`.

---

## What this is not

Be clear-eyed about it — the limits are in
[`docs/spec/20-backend-and-hosting.md`](../spec/20-backend-and-hosting.md):

- **The token is a shared secret, not authentication.** No per-user sessions, so a coach
  endpoint cannot yet enforce "only *your* clients". Production needs the RBAC model in
  [`docs/spec/15-data-model-permissions.md`](../spec/15-data-model-permissions.md).
- **No audit log.** Privileged reads of body data must be recorded before real members use this.
- **The `users` table is not a login system.** The browser checks the password against a
  SHA-256 hash it can read; the API does not issue or verify sessions at all. Real accounts
  need server-side verification, a slow hash (bcrypt/argon2) and signed sessions.
- **CSV has no transactions and no concurrent writers.** Each write rewrites a whole table
  under a process-local lock. Correct for one process at pilot scale; two API workers
  writing the same tab can lose a row.
- **Sheets has hard limits:** roughly 60 requests/minute/user, 10 million cells per
  spreadsheet, no transactions, no row-level access control, and anyone with the link sees
  everything. Fine for ~100 pilot members and the content tabs. Not fine for 10,000 members.
- **`PUT /api/members/{id}` rewrites whole tabs.** Correct and simple at pilot scale; move to
  the append-only `/logs/{tab}` path before the log tabs get large.

`app/stores/` is the seam. A Postgres or Cloudflare D1 store is one more file implementing
the same four methods — no router or front-end changes.

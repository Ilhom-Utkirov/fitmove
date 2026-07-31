# FitMove Python backend

A small FastAPI service that gives the prototype a real backend: **Google Sheets as the
data store**, a **Coach Vita** endpoint powered by Claude, and coach/admin views computed
server-side so the app and the dashboards can never disagree.

It runs with **zero configuration** — no sheet, no API key. Add each one when you want it.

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

With no configuration you get the **in-memory store** (data lost on restart) and the
**offline coach**. Everything below is optional.

---

## 1. Google Sheets as the database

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
9. Create the tabs:

```bash
python scripts/init_sheet.py           # create every tab with its header row
python scripts/init_sheet.py --seed    # also copy the built-in food/exercise content in
```

Restart. `/api/health` should now report `"store": "sheets"`.

### The tabs

| Tab | Holds | Who edits it |
|---|---|---|
| `members` | One row per member: profile, plan, consents, points | The app |
| `weights`, `measures`, `photos` | Body data. **`photos` stores dates and notes only — never images.** | The app |
| `food_log`, `workouts`, `habits`, `checkins` | Daily logs | The app |
| `leads`, `support` | Trial requests, support tickets | The app; your team works them |
| `foods`, `exercises`, `tracks`, `lessons`, `venues`, `challenges` | Reference content | **Your team, by hand** |

That split is the real reason to use Sheets: a nutritionist can add a local dish or fix a
portion size in the `foods` tab and it appears in the app on the next load — no deploy, no CMS.

`portions` and `variants` accept either JSON or a compact form:

```
Small serving:250 | Standard serving:350:d | Large serving:450
Homemade:1 | Restaurant:1.2
```

(`:d` marks the default. `1.2` means "20% more calories".)

---

## 2. Coach Vita (real AI)

```bash
# in backend/.env
ANTHROPIC_API_KEY=sk-ant-...
ANTHROPIC_MODEL=claude-opus-5
```

Get a key at [console.anthropic.com](https://console.anthropic.com). The browser probes
`GET /api/chat` on load and switches from the offline coach automatically.

The system prompt sets hard boundaries that match [`docs/16-safety-privacy.md`](../docs/16-safety-privacy.md):
no diagnosis, no cortisol claims, a calorie floor, and a doctor referral for injuries,
pregnancy, diabetes or medication.

**Model settings, and why:** thinking is on by default on Claude Opus 5 and `max_tokens`
caps thinking *plus* reply — so a short coach answer can get truncated mid-sentence. A chat
reply is not a reasoning task, so `chat.py` disables thinking and runs at `effort: "low"`:
faster, cheaper, and never truncated.

---

## 3. Connect the front end

The app is local-only until you point it at the API. In the browser console:

```js
localStorage.setItem('fitmove_api_base', 'http://localhost:8787')
```

Reload. You should see a "Backend connected" toast, and **Profile → My data → Backend**
shows the store, the AI status and your member id.

Serving the app *from* the backend (http://localhost:8787/) needs no configuration at all —
same origin is detected automatically.

What the bridge does ([`assets/js/core/api.js`](../assets/js/core/api.js)):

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
| `GET` | `/api/content/{kind}` | `foods` `exercises` `tracks` `lessons` `venues` `challenges` |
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
[`docs/20-backend-and-hosting.md`](../docs/20-backend-and-hosting.md):

- **The token is a shared secret, not authentication.** No per-user sessions, so a coach
  endpoint cannot yet enforce "only *your* clients". Production needs the RBAC model in
  [`docs/15-data-model-permissions.md`](../docs/15-data-model-permissions.md).
- **No audit log.** Privileged reads of body data must be recorded before real members use this.
- **Sheets has hard limits:** roughly 60 requests/minute/user, 10 million cells per
  spreadsheet, no transactions, no row-level access control, and anyone with the link sees
  everything. Fine for ~100 pilot members and the content tabs. Not fine for 10,000 members.
- **`PUT /api/members/{id}` rewrites whole tabs.** Correct and simple at pilot scale; move to
  the append-only `/logs/{tab}` path before the log tabs get large.

`app/stores/` is the seam. A Postgres or Cloudflare D1 store is one more file implementing
the same four methods — no router or front-end changes.

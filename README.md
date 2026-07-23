# FitMove 💪 — Phase 0 Proof of Concept

A youth fitness movement platform: a polished website, an AI coach chatbot,
24+ healthy recipes, workout programs, and a daily assistant that reminds you
to **drink water** and **train**.

This is the **Phase 0** deliverable described in [`PLAN.md`](PLAN.md) — the thing
you show the investor to prove the idea is real and that you can build it.

---

## What's inside

| Feature | Where |
|---|---|
| 🏠 Landing page — the movement, mission, features | Home tab |
| 🥗 24 healthy recipes with calories & macros | Recipes tab |
| 🏋️ 8 workout programs (beginner → advanced, home & gym) | Workouts tab |
| 🤖 "Coach Vita" AI chatbot | AI Coach tab |
| 💧 Water + workout reminders (browser notifications) | Reminders tab |
| 📊 BMI & daily-calorie calculators | Tools tab |

---

## How to run it (choose one)

### Option A — Just open it (zero setup) ✅ easiest for a demo
Double-click **`index.html`** to open it in your browser. Everything works:
recipes, workouts, the coach, reminders, and calculators.

> The coach runs on a built-in offline "brain" — no internet or API key needed.
> Perfect for demoing on any laptop, even offline.

> Tip: for browser notifications to work reliably, serve it over `http://`
> instead of `file://`. Any static server works, e.g. with Python installed:
> ```
> python -m http.server 5500
> ```
> then open http://localhost:5500

### Option B — With a real AI coach (Phase 1 preview) ⚡
Power the coach with a real Claude AI model. This runs a tiny backend that keeps
your API key safe on the server.

```bash
cd server
npm install
# PowerShell:
$env:ANTHROPIC_API_KEY="sk-ant-your-key"
npm start
```

Then open **http://localhost:8787** — the coach **auto-detects** the backend and answers
using real AI. (Get a key at https://console.anthropic.com.)

### Option C — Deploy it to the web (Cloudflare Pages) ☁️
The site is ready to deploy: static files plus a serverless AI coach. See
**[`DEPLOY.md`](DEPLOY.md)**. On Cloudflare, add your `ANTHROPIC_API_KEY` as a secret and
the real AI coach turns on automatically — no code changes needed.

---

## Demo script for the investor (5 minutes)
1. **Hook:** "Half your new members quit within 6 months. Nothing keeps them going
   between gym visits. I built the thing that does."
2. Open FitMove. Ask the coach: *"I'm 95kg and want to lose weight, where do I start?"*
3. Go to **Reminders**, start a water reminder, click "Enable notifications".
4. Scroll the **Recipes** and open a **beginner workout**.
5. **The vision:** "This is Phase 0. Phase 2 is the movement — your members posting
   their transformations and bringing their friends." (See `PLAN.md`.)
6. **The ask:** one club + 8 weeks for a pilot.

---

## Project structure
```
fitness_chatbot/
├── PLAN.md            ← the phased business plan / investor pitch
├── README.md          ← this file
├── DEPLOY.md          ← how to deploy to Cloudflare Pages
├── index.html         ← the app (single page)
├── _headers           ← Cloudflare caching / security headers
├── assets/
│   ├── css/styles.css
│   └── js/
│       ├── recipes.js     recipe data + UI
│       ├── workouts.js    workout data + UI
│       ├── coach.js       AI coach (offline + auto-detect real AI)
│       ├── reminders.js   water & workout reminders
│       ├── tools.js       BMI & calorie calculators
│       └── app.js         navigation, modals, toasts
├── functions/
│   └── api/chat.js    ← serverless AI coach (Cloudflare Pages Function)
└── server/            ← OPTIONAL Node backend (alt. to Cloudflare)
    ├── server.js
    ├── package.json
    └── .env.example
```

## Tech
Plain HTML/CSS/JavaScript — no build step, no framework, runs anywhere. The optional
backend is Node.js + Express + the official Claude SDK. Built to be easy to extend
into the Phase 1 MVP (accounts, cloud storage, real AI) described in `PLAN.md`.

---
*Phase 0 of the FitMove roadmap. Built to start a movement.*

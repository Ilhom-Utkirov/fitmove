# The docs folder — all documentation lives here

**Every `.md` file in this project is inside `docs/`.** Nothing is documented
anywhere else. Start with [`getting-started.md`](getting-started.md) — the
quick tour, demo accounts and how to run the app.

## The folder map

```
docs/
├── README.md            ← you are here: the index
├── getting-started.md   ← run the app in 30 seconds, accounts, repo layout
├── guides/              ← HOW-TO: operating what is built (clear names, no numbers)
├── spec/                ← WHAT & WHY: the numbered platform specification (00–20)
└── archive/             ← historical briefs — context, not instructions
```

- **guides/** answer "how do I do X today". Add new ones with a clear
  `topic-guide.md` name.
- **spec/** files are numbered in reading order and describe the platform
  design. Add new ones with the next free number.
- The app's **data** is not documented here by accident: every recipe, task,
  venue and account lives as CSV in [`data/`](../data/) — the database —
  explained in [`guides/data-guide.md`](guides/data-guide.md).

## Guides — how to operate the app

| Guide | Read it when you want to… |
|---|---|
| [getting-started.md](getting-started.md) | run the site, sign in with demo accounts, understand the repo layout |
| [guides/studio-guide.md](guides/studio-guide.md) | create / edit every content card (programmes, recipes, foods, exercises, venues, lessons, tracks, challenges), assign member tasks, personalize programmes, manage the team |
| [guides/programme-tasks.md](guides/programme-tasks.md) | the task model: blocks → tasks, photo demonstrations, "I did it" tracking, audience guidance, personalized copies |
| [guides/images-guide.md](guides/images-guide.md) | where every photo lives, exact file names (incl. your generated model & sequence images), men/women variants, uploads vs files |
| [guides/data-guide.md](guides/data-guide.md) | the CSV database: rules, every column, adding rows, Google Sheets mode |
| [guides/languages-guide.md](guides/languages-guide.md) | English / O'zbekcha / Русский: how the translation layer works, fixing wording, adding a language |
| [guides/backend-guide.md](guides/backend-guide.md) | run the FastAPI backend, stores, the AI coach key |
| [guides/deploy.md](guides/deploy.md) | put the site online (Cloudflare) with the real AI coach |
| [guides/image-credits.md](guides/image-credits.md) | photo attribution (auto-written by `scripts/get-images.js`) |

## Specification — what the platform is

| # | Document | What it covers |
|---|---|---|
| 00 | [Platform overview](spec/00-platform-overview.md) | Positioning, the six products, roles, module map, principles |
| 01 | [Member app](spec/01-member-app.md) | Navigation, the 20 member modules, the **Today** dashboard |
| 02 | [Transformation & body](spec/02-transformation-body.md) | Plan & Progress page, body viewer, scan safety rules |
| 03 | [Nutrition](spec/03-nutrition.md) | Logging methods, Uzbek food database, portions, adaptive targets |
| 04 | [Training](spec/04-training.md) | Programmes, workout logger, exercise library, analytics |
| 05 | [Discover & marketplace](spec/05-discover-marketplace.md) | Gyms, coaches, classes, events, filters, revenue models |
| 06 | [Community & challenges](spec/06-community-challenges.md) | Feed, groups, leaderboard ethics, FitPoints, rewards |
| 07 | [Education](spec/07-education.md) | Learning tracks, lesson structure, medical review, cortisol rule |
| 08 | [Coaching portals](spec/08-coaching-portals.md) | Instructor portal, Client 360, alerts, copilot, nutritionist role |
| 09 | [Partner & corporate](spec/09-partner-corporate.md) | Gym partner portal, corporate wellness, employer privacy rule |
| 10 | [Admin & operations](spec/10-admin-operations.md) | Admin portal, users page, operations/observability portal |
| 11 | [Analytics & churn](spec/11-analytics-churn.md) | Metric tree, rule-based churn score, outcome dashboards |
| 12 | [Payments](spec/12-payments.md) | Plans, packages, partner payouts, local providers |
| 13 | [Health integrations](spec/13-integrations.md) | Apple Health, Health Connect, wearables, scales |
| 14 | [Localisation (Uzbekistan)](spec/14-localisation-uz.md) | Languages, local food, cultural modes |
| 15 | [Data model & permissions](spec/15-data-model-permissions.md) | Entities, roles, RBAC matrix, audit events |
| 16 | [Safety & privacy](spec/16-safety-privacy.md) | Health-claim boundaries, consent, retention, moderation |
| 17 | [MVP scope](spec/17-mvp-scope.md) | What to build for the first 100 users |
| 18 | [Roadmap](spec/18-roadmap.md) | Phase 1 → Phase 4 |
| 19 | [Implementation status](spec/19-implementation-status.md) | What this repository actually ships today |
| 20 | [Backend & hosting](spec/20-backend-and-hosting.md) | Google Sheets vs a real database, serverless on Cloudflare |

## Archive

| Document | What it was |
|---|---|
| [archive/fable-brief.md](archive/fable-brief.md) | The original modern-redesign build brief |
| [archive/plan.md](archive/plan.md) | The early project plan the phases were built from |

## Status legend used throughout

| Marker | Meaning |
|---|---|
| ✅ | Built and working in this repository |
| 🟡 | Built as a working prototype on demo/seeded data |
| ⬜ | Specified only — not built yet |

| Priority | Meaning |
|---|---|
| **MVP** | Required for the first 100-user pilot |
| **P1** | Next after the pilot proves retention |
| **P2** | Later — depends on partners, hardware or scale |

## One-line summary

> FitMove is not a calorie-and-workout app. It is a fitness **platform**: a member app for
> daily behaviour change, portals for the professionals and businesses who serve those members,
> and an operations layer that keeps the whole thing safe, measurable and profitable.

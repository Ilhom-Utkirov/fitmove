# FitMove — Platform Specification

This folder turns the raw platform plan into a structured, buildable specification.

**Read in this order:**

| # | Document | What it covers |
|---|---|---|
| 00 | [Platform overview](00-platform-overview.md) | Positioning, the six products, roles, module map, principles |
| 01 | [Member app](01-member-app.md) | Navigation, the 20 member modules, the **Today** dashboard |
| 02 | [Transformation & body](02-transformation-body.md) | Plan & Progress page, 3D body viewer, scan safety rules |
| 03 | [Nutrition](03-nutrition.md) | Logging methods, Uzbek food database, portions, adaptive targets |
| 04 | [Training](04-training.md) | Programmes, workout logger, exercise library, analytics |
| 05 | [Discover & marketplace](05-discover-marketplace.md) | Gyms, coaches, classes, events, filters, revenue models |
| 06 | [Community & challenges](06-community-challenges.md) | Feed, groups, leaderboard ethics, FitPoints, rewards |
| 07 | [Education](07-education.md) | Learning tracks, lesson structure, medical review, cortisol rule |
| 08 | [Coaching portals](08-coaching-portals.md) | Instructor portal, Client 360, alerts, copilot, nutritionist role |
| 09 | [Partner & corporate](09-partner-corporate.md) | Gym partner portal, corporate wellness, employer privacy rule |
| 10 | [Admin & operations](10-admin-operations.md) | Admin portal, users page, operations/observability portal |
| 11 | [Analytics & churn](11-analytics-churn.md) | Metric tree, rule-based churn score, outcome dashboards |
| 12 | [Payments](12-payments.md) | Plans, packages, partner payouts, local providers |
| 13 | [Health integrations](13-integrations.md) | Apple Health, Health Connect, wearables, scales |
| 14 | [Localisation (Uzbekistan)](14-localisation-uz.md) | Languages, local food, cultural modes |
| 15 | [Data model & permissions](15-data-model-permissions.md) | Entities, roles, RBAC matrix, audit events |
| 16 | [Safety & privacy](16-safety-privacy.md) | Health-claim boundaries, consent, retention, moderation |
| 17 | [MVP scope](17-mvp-scope.md) | What to build for the first 100 users |
| 18 | [Roadmap](18-roadmap.md) | Phase 1 → Phase 4 |
| 19 | [Implementation status](19-implementation-status.md) | What this repository actually ships today |
| 20 | [Backend & hosting](20-backend-and-hosting.md) | Google Sheets vs a real database, and running serverless on Cloudflare from GitHub |

## Status legend

Used throughout these documents:

| Marker | Meaning |
|---|---|
| ✅ | Built and working in this repository |
| 🟡 | Built as a working prototype on demo/seeded data |
| ⬜ | Specified only — not built yet |

## Priority legend

| Marker | Meaning |
|---|---|
| **MVP** | Required for the first 100-user pilot |
| **P1** | Next after the pilot proves retention |
| **P2** | Later — depends on partners, hardware or scale |

## One-line summary

> FitMove is not a calorie-and-workout app. It is a fitness **platform**: a member app for
> daily behaviour change, portals for the professionals and businesses who serve those members,
> and an operations layer that keeps the whole thing safe, measurable and profitable.

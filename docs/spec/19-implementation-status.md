# 19 — Implementation status

What this repository actually ships today, honestly. Everything runs client-side with no build
step and no backend: open `index.html` and it works.

## How to demo it

1. Open `index.html`.
2. On the welcome screen choose **Explore with demo data** — this seeds 8 weeks of a realistic
   member (weigh-ins with real noise, a deliberate two-week stall, 5-day-a-week logging, ~85%
   training adherence, check-ins, measurements, photo sessions).
3. Walk the bottom/primary nav: **Today → Food → Train → Progress → Community**.
4. Use **More** for My Plan, Discover, Learn, Coach chat, Reminders, Tools, Payments, Profile.
5. Use the **role switcher** in the header to open the Instructor, Admin and Operations portals.

Or choose **Create my plan** to go through real onboarding with an empty account.

## Built and working ✅

| Area | What works |
|---|---|
| Onboarding | 5-step flow; goal, body numbers, activity, training days, preferences, injuries, granular consent. Computes the plan and seeds the first weigh-in and measurement. |
| Today | Greeting, plan day, streak, adherence; **contextual next-action card** with the documented priority order; 8 KPI tiles; progress preview with trend chart and silhouette; coach card; community card; one education card; quick logging (water, steps, sleep, weight, mood/stress). |
| My Plan | Phase, trend weight, target range, weekly rate, milestone estimate as a range, daily targets, *"how is this calculated"* (Mifflin-St Jeor shown step by step), calorie-floor enforcement, override, training week editor, milestone timeline, check-in history. |
| Food | Day navigation, calorie ring, macro/fibre/water bars, four meal groups, add/remove entries, 7-day average, meal distribution, logging consistency, contextual coach comment, copy-yesterday. Add sheet with Search / Recent / Favourites / Recipes / Quick add, **named portions** (small / standard / large / custom grams) and **variants** (homemade vs restaurant). 62-food database, Uzbek kitchen first. |
| Train | Today's session from the programme, planned exercises with previous performance, **set-by-set logger** (weight × reps, done ticks, add set), **rest timer** with beep, **PR detection** via estimated 1RM, RPE, notes, **pain flag**; history; 15-exercise library with how-to, mistakes, easier/harder/home options and contraindications; analytics (volume, muscle-group distribution, records, completion); programme picker. |
| Progress | Overview, weight-trend chart (raw dots + EMA trend + target band), measurements table and chart, photo-session records with standardised-capture guidance, **body view** with front/side/back, two-date comparison with ghost overlay, timeline slider, measurement markers, *"what changed"* summary, RFM body-fat estimate **with method and confidence**, per-scope sharing toggles. |
| Weekly check-in | 4 subjective questions + logged data → **decision engine** (hold / review inputs / small reduction / increase / diet break / not enough data) with the non-punitive copy from the spec, focus list, target update. |
| Community | Feed with reactions and reporting, 6 groups, 6 challenges with join/progress/rules/sponsor, **consistency leaderboard** (with the explicit refusal to rank by kilograms), workout-buddy matching, FitPoints rewards catalogue with redemption. |
| Discover | Gyms/coaches/nutritionists/classes/events, 19 filters, district and sort controls, illustrative map with pins, full venue profile (facilities, equipment, timetable, prices, trainers, busy hours, cancellation), **"Request trial" lead flow**, labelled sponsored listing. |
| Learn | 5 tracks, 12 lessons with all nine required parts, quiz with feedback, completion tracking, medical-review status and review date on every lesson, and the **cortisol safety panel**. |
| Payments | 4 plans × monthly/annual, add-ons, promo code, referral code, payment history with invoices, pause/cancel/refund flows, provider list and architecture notes. |
| Profile & privacy | Editable profile, language selector, cultural-mode toggles, **10 separate revocable consents**, employer-sees/never-sees table, **access log**, notification matrix with quiet hours, support tickets, storage summary, **JSON export**, typed-confirmation delete, demo-data controls. |
| Instructor portal | Coach switcher; dashboard (10 KPIs, attention list, today's sessions, month summary); client table with 10 filters and every documented column; **Client 360** with 9 tabs, 8 KPI cards and risk badges; check-in queue; calendar grid; earnings. **Body tabs respect the member's grant** — no grant means no data, with an explanation. **Coach copilot** drafts a 7-day summary and message and requires approval. |
| Admin portal | Overview with activation funnel and acquisition sources; users table with masked body columns and a **reason-required, audited permission request**; retention cohort heatmap; rule-based churn scoring with buckets and highest-risk list; programme-outcome dashboard (aggregate only); **coach scorecard that excludes kilograms lost**; moderation queue; hash-chained audit log. |
| Operations portal | Uptime, request volume, p50/p95/p99, error rate, latency and error charts, database (incl. restore-test age), job queues, payment providers **with business impact**, notification delivery, AI/3D metrics **including cost per feature**, storage, security table, release list. |
| Kept from Phase 0 | 26 recipes, 8 programmes, Coach Vita (offline brain + auto-upgrade to the Cloudflare function), water/workout reminders with browser notifications, BMI and calorie calculators. |

## Prototype-only, by design 🟡

- **All data is localStorage.** `assets/js/core/state.js` is the seam a real API replaces; the shape matches [15](15-data-model-permissions.md).
- **Progress photos store no images** — only date and note. This is deliberate: the prototype should not accumulate body images. The capture guidance and privacy model are implemented; encrypted storage is not.
- **The body view is a measurement-driven silhouette**, not a scan. The provider interface is specified in [02](02-transformation-body.md).
- **Portal data is generated** (96 deterministic clients from a fixed seed) so the dashboards are stable between reloads.
- **The Discover map is illustrative** — no tiles, no geolocation.
- **No payment gateway is called.** Plan changes and invoices are recorded locally.
- **Instructor calendar is a read-only grid**, not a booking system.
- **Interface language is English.** Food names are localised; per-language content packs are a content task, not a code task.

## Not built ⬜

Barcode / photo / voice logging · custom user recipes · restaurant menus · instructor meal templates ·
programme builder UI · video in the exercise library · camera form analysis · 3D scanning ·
health-app integrations · online booking · QR check-in · gym partner portal · corporate portal ·
nutritionist portal · marketplace · education CMS · food-database admin · support queue in admin ·
ML churn model · real notifications infrastructure.

Each of these has a spec section and a phase in [18](18-roadmap.md). Nothing above is blocked by
the current architecture.

## Code map

```
index.html                    shell + static views (coach, reminders, tools, recipes, programmes, about)
assets/css/styles.css         original design system
assets/css/platform.css       platform components (tiles, tables, charts, sheets, tab bar…)
assets/js/core/state.js       Store (localStorage) + Calc (plan maths, adherence, check-in engine, churn)
assets/js/core/ui.js          formatting, SVG charts, rings, silhouette, tiles, delegated-click helper
assets/js/core/app.js         router, role switcher, more-menu, modal, toasts, boot
assets/js/data/foods.js       62 foods, Uzbek-first, named portions + variants
assets/js/data/exercises.js   15 exercises + session templates per programme
assets/js/data/lessons.js     5 tracks, 12 reviewed lessons
assets/js/data/venues.js      6 venues, 5 professionals, 6 events, districts
assets/js/data/social.js      groups, posts, challenges, leaderboard, buddies, coach thread
assets/js/data/portal.js      96 deterministic demo clients + aggregate metrics, cohorts, scorecards
assets/js/modules/*.js        member modules (onboarding, today, plan, food, train, progress,
                              checkin, community, discover, learn, payments, profile,
                              recipes, workouts, coach, reminders, tools)
assets/js/portals/*.js        instructor, admin, ops
functions/api/chat.js         Cloudflare Pages Function powering Coach Vita
server/                       optional local Node server for the same endpoint
```

## Verification

A jsdom harness boots the page and exercises every view, tab, modal and flow — onboarding,
demo seeding, food logging with portions, the workout logger, weight logging, the check-in engine,
lesson quiz, Client 360 across all tabs, the admin permission gate, plan purchase, consent
persistence, the role switcher, repeated-render listener safety, and every screen in the empty state.
All 40 checks pass. The harness lives outside the repository; re-create it by loading `index.html`
in jsdom, evaluating the script tags as one bundle, and calling `App.boot()`.

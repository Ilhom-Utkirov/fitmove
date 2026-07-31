# 14 — Localisation & Uzbekistan-specific modules

These are the modules that a foreign competitor will not build, and they are the reason a
local user picks FitMove over a global app.

## Localisation

| Area | Requirement |
|---|---|
| Languages | **Uzbek (Latin)**, **Russian**, **English** |
| Food names | Local names first, with transliteration and Russian variants as search aliases |
| Portion units | Local serving language: *bir kosa*, *bir tovoq*, *bir piyola*, plate, bowl, glass |
| Payment methods | Click, Payme, Uzum — see [Payments](12-payments.md) |
| Coach languages | Filterable in Discover — a real constraint for many members |
| Date, number, currency | UZS, local formats |
| Content review | Health content is reviewed **per language**, not translated and published |

Translation quality matters most in three places: onboarding, safety copy, and the check-in.
Everything else can be iterated.

## Cultural modes

| Mode | What it changes |
|---|---|
| **Ramadan activity and nutrition mode** | Meal windows move to suhoor/iftar; training moved to evening; hydration targets shift to the eating window; reminders respect the fast |
| **Family challenge mode** | Household teams, shared step goals, family walking month |
| **Women-only community and gym filters** | Women-only groups, women-only venues, women trainers |
| **Beginner low-impact mode** | Removes jumping and floor-to-stand transitions; joint-friendly alternatives |
| **Office-worker programme** | Desk mobility, walking breaks, 20-minute sessions |
| **Home-workout mode** | Zero-equipment path through every programme |
| **Mountain-hike preparation** | Chimgan/Beldersay-style progressive plan: step volume, incline, load carry |
| **Wedding preparation programme** | Fixed-date countdown with a realistic, safe pace |
| **Post-holiday recovery programme** | Re-entry after Navruz, Eid, New Year — deliberately gentle |

## Safety note — Ramadan and medical guidance

Any Ramadan or medical guidance **must be reviewed by qualified professionals**, especially for
users with diabetes, pregnancy, medication schedules or chronic conditions.

Implementation:

1. Entering Ramadan mode shows a one-time screen asking whether the member has a condition that
   affects fasting; if yes, the app shows a "talk to your doctor" panel and switches to a
   conservative habit-only plan.
2. Ramadan mode never increases a calorie deficit.
3. Training intensity guidance defaults down, not up.
4. The mode is reversible at any time and does not alter historical data.

## Local content backlog

- Uzbek food database with verified portions ([Nutrition](03-nutrition.md))
- District-level groups for Tashkent, then Samarkand, Bukhara, Namangan, Andijan, Fergana
- Local event calendar: parkruns, city walks, football, mountain hikes
- Local partner rewards: gyms, healthy cafés, sports shops
- Trainer verification against local certification bodies

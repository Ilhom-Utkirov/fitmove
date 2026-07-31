# 00 — Platform overview

## The shift

The current product covers **tracking**. A tracking app is a feature, not a business.
To build a company and a fitness culture, FitMove needs modules for daily engagement,
coaching, community, discovery, bookings, challenges and rewards, partner management,
corporate wellness, content moderation and health safety, and analytics, retention and payments.

The structure below combines four proven product patterns:

| Pattern | Reference behaviour | Where it lands in FitMove |
|---|---|---|
| Fast nutrition logging + adaptive targets | MacroFactor-style | [Nutrition](03-nutrition.md), weekly check-in |
| Workout tracking + social progress | Hevy-style | [Training](04-training.md), [Community](06-community-challenges.md) |
| Client coaching workflow | Trainerize-style | [Coaching portals](08-coaching-portals.md) |
| Venue and activity discovery | 1Fit-style | [Discover](05-discover-marketplace.md) |

## The six products

| Product | Main user | Purpose | Build phase |
|---|---|---|---|
| **Member app** | Ordinary users | Lose fat, train, learn, join challenges, find services | Phase 1 |
| **Instructor portal** | Trainers / coaches | Manage clients, programmes, check-ins, communication | Phase 1 |
| **Nutritionist portal** | Qualified nutrition specialists | Review food logs, manage nutrition plans | Phase 2 |
| **Gym partner portal** | Gyms, studios, sports centres | Publish venues, classes, prices; manage bookings | Phase 3 |
| **Corporate portal** | Employers and HR | Employee wellness programmes and challenges | Phase 4 |
| **Admin & operations** | Internal team | Users, analytics, content, payments, partners, system health | Phase 1 (thin) → grows |

You do not need to build all six immediately. **But the database and the permission model
must be designed for all six from day one** — retrofitting roles and row-level access after
you have real user body data is expensive and risky. See [Data model & permissions](15-data-model-permissions.md).

## Module map

```
MEMBER                    PROFESSIONAL              BUSINESS                 INTERNAL
──────                    ────────────              ────────                 ────────
Onboarding                Instructor dashboard      Gym profile & venues     Users & roles
Today dashboard           Client list               Classes & timetable      Instructors
Plan (transformation)     Client 360                Pricing & packages       Nutritionists
Progress & body           Programme builder         Bookings & QR check-in   Gyms & partners
Nutrition                 Check-in review           Reviews                  Corporate clients
Training                  Messaging                 Payouts & reports        Programmes
Weekly check-in           Calendar                  ──────                   Challenges
Habits & recovery         Groups                    Corporate programmes     Community moderation
Coach connection          Templates                 Departments & teams      Education CMS
Community                 Earnings                  Company challenges       Food database
Challenges & rewards      ──────                    Wellness budget          Exercise library
Education                 Nutritionist: food-log    Aggregate reporting      Bookings & events
Discover (gyms/coaches)   review, meal plans,       (never individual)       Payments
Events                    lab uploads, referral                              Marketplace
Marketplace                                                                  Growth & referrals
Payments & membership                                                        Analytics
Health integrations                                                          Support & safety
Notifications                                                                Audit logs
Profile, privacy, support                                                    Operations (health)
```

## Product principles

These are non-negotiable and they shape many decisions in the rest of the spec.

1. **Action before education.** The main screen answers *"what should I do today?"*.
   Education supports the action; it does not replace it. See [Member app](01-member-app.md).
2. **Never diagnose.** The app educates about stress, sleep, recovery and nutrition.
   It does not infer medical conditions from behaviour, photographs or body shape.
   See [Safety & privacy](16-safety-privacy.md).
3. **Rank consistency, not thinness.** Leaderboards reward attendance, habits and
   contribution — never "most kilograms lost" or "lowest calories".
   See [Community](06-community-challenges.md).
4. **Body data is the most sensitive data in the product.** Photos and scans are private by
   default, permissioned separately for coach access and public sharing, deletable by the user,
   and every privileged read is audited. See [Data model & permissions](15-data-model-permissions.md).
5. **Do not punish the user.** A missed target triggers a review of logging, activity, sleep
   and hunger — not an automatic calorie cut. See [Nutrition](03-nutrition.md).
6. **Measure demand before building marketplace plumbing.** Leads before bookings; bookings
   before QR check-in; QR before payouts. See [Discover](05-discover-marketplace.md).
7. **Separate the scanning technology from the product.** BodyScan is an isolated module behind
   an interface so the capture method can be replaced or upgraded.
   See [Transformation & body](02-transformation-body.md).

## Phases at a glance

| Phase | Theme | Contents |
|---|---|---|
| **1** | Transformation product | Today, Food, Train, Progress, Check-ins, Coach, Community, Payments |
| **2** | Engagement & discovery | Education, Challenges & rewards, Gym search, Coach search, Events, Health integrations, better body visualisation |
| **3** | Marketplace | Online bookings, QR check-in, gym partner portal, coach & nutritionist marketplace, partner payouts, sponsored offers |
| **4** | B2B & advanced AI | Corporate portal, full 3D scan, exercise-form analysis, churn prediction, AI coach copilot, personalised content, automated programme adaptation |

Full detail: [Roadmap](18-roadmap.md).

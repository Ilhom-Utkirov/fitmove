# 01 — Member app

## Core navigation

Five primary destinations. Everything else lives under **More** or the profile menu.

```
Bottom / primary nav        More menu
────────────────────        ─────────
Today                       My Plan
Food                        Discover  (gyms, coaches, nutritionists, classes, events)
Train                       Learn
Progress                    Coach chat
Community                   Challenges
                            Reminders
                            Tools (BMI / calories)
                            Payments & membership
                            Profile, privacy & support
```

Full tree:

```
FITMOVE MEMBER APP
├── Today
├── My Plan
├── Food
├── Train
├── Progress
│   ├── Weight trend
│   ├── Measurements
│   ├── Progress photos
│   └── 3D body
├── Community
│   ├── Feed
│   ├── Groups
│   ├── Challenges
│   └── Workout buddies
├── Discover
│   ├── Gyms
│   ├── Coaches
│   ├── Nutritionists
│   ├── Classes
│   └── Events
├── Learn
├── Coach chat
├── Payments
└── Profile & privacy
```

## The 20 member modules

| # | Module | Main features | Priority | Status |
|---|---|---|---|---|
| 1 | Registration & onboarding | Age, sex, height, weight, waist, activity level, goals, training experience, food preferences, injuries, consent | MVP | ✅ |
| 2 | Today dashboard | Calories remaining, next workout, steps, water, habits, coach message, challenge status | MVP | ✅ |
| 3 | Fat-loss plan | Starting point, target, expected range, weekly pace, calorie target, macro targets, milestone timeline | MVP | ✅ |
| 4 | Progress & body | Weight trend, waist, measurements, progress photos, body-fat estimate, 3D avatar | MVP / P2 | 🟡 (silhouette; 3D deferred) |
| 5 | Nutrition tracking | Search, portions, recipes, barcode, photo, voice, favourites, copy previous meals | MVP | 🟡 (search/portions/recipes/favourites/copy ✅; barcode, photo, voice ⬜) |
| 6 | Exercise tracking | Programmes, workouts, sets, reps, weights, rest timer, personal records | MVP | ✅ |
| 7 | Weekly check-in | Hunger, energy, sleep, stress, adherence, weight trend, plan adjustment | MVP | ✅ |
| 8 | Habits & recovery | Sleep, steps, water, stress, mood, stretching, recovery days | MVP | ✅ |
| 9 | Coach connection | Assigned coach, chat, video consultation, plan feedback, appointments | MVP / P1 | 🟡 (chat ✅, video ⬜) |
| 10 | Community | Stories, local groups, team posts, comments, encouragement, moderation | MVP / P1 | 🟡 |
| 11 | Challenges & rewards | Team challenges, attendance points, streaks, rewards, sponsor prizes | MVP / P1 | 🟡 |
| 12 | Education hub | Short courses, articles, videos, quizzes, myths, practical actions | P1 | 🟡 |
| 13 | Gym & studio search | Map, filters, profiles, prices, schedules, reviews, trial passes | P1 | 🟡 (lead flow, no live booking) |
| 14 | Coach search | Profile, speciality, language, experience, ratings, price, booking | P1 | 🟡 |
| 15 | Event discovery | Walks, runs, hikes, football, dance, classes, family events | P1 | 🟡 |
| 16 | Marketplace | Programmes, healthy meals, equipment, services, partner offers | P2 | ⬜ |
| 17 | Payments & membership | Subscriptions, packages, invoices, promo codes, referrals, pause, cancellation | MVP | 🟡 (UI complete, no live gateway) |
| 18 | Health integrations | Steps, sleep, heart rate, workouts, weight, body-fat sync | P2 | ⬜ (see [13](13-integrations.md)) |
| 19 | Notifications | Meal reminders, workout reminders, check-ins, bookings, coach messages | MVP | ✅ (browser notifications) |
| 20 | Profile, privacy & support | Permissions, data export/delete, blocked users, support tickets, language | MVP | ✅ |

## Today — the main screen

**Today is the home screen, not Education.** Most people open a fitness app because they need
to know *"what should I do today?"*. A cortisol lesson does not answer that question.

### Structure

**1. Daily status**
- Greeting and current programme day — *"Day 16 of your 42-day transformation"*
- Current streak
- Weekly adherence score
- Short encouraging message

**2. Main action card** — exactly one, chosen by context:

> **Your next action: Log breakfast**
> Approximately 1,640 kcal remaining today

> **Today's workout: Full Body Beginner**
> 38 minutes · Home · No equipment

Selection order (first match wins):
1. Weekly check-in overdue → *Complete your check-in*
2. Unread coach message → *Reply to your coach*
3. Scheduled workout today and not yet logged, and it is after 15:00 → *Start today's workout*
4. No meal logged for the current meal window → *Log breakfast / lunch / dinner*
5. Scheduled workout today, not yet logged → *Start today's workout*
6. Everything done → *Nothing due — log tomorrow's plan or read today's lesson*

**3. KPI cards**
- Calories and protein
- Steps
- Water
- Sleep
- Workout completion
- Current challenge progress

**4. Progress preview**
- Weight trend
- Waist change
- Avatar preview
- Next body-scan date

**5. Coach section**
- Latest coach message
- Check-in due
- Next appointment

**6. Community section**
- Team progress
- Friend activity
- Upcoming local event

**7. Education card** — one short contextual lesson only:

> **Today's 3-minute lesson**
> Why poor sleep can increase hunger the next day

The full library stays under **Learn**.

## Notifications

| Trigger | Channel | Default |
|---|---|---|
| Water interval | Push / browser + in-app toast | Off (user starts it) |
| Workout time on training days | Push / browser | Off |
| Meal window with nothing logged | Push | On |
| Weekly check-in due | Push | On |
| Coach message | Push | On |
| Booking confirmation / reminder | Push + email | On |
| Challenge result | Push | On |
| Payment failed | Push + email | On |

Quiet hours and per-category opt-out live in Profile → Notifications.

# 08 — Instructor & nutritionist portals

Trainerize is the structural reference: a coaching platform connects workouts, nutrition,
habits, messaging, progress and payments in one client-centric workflow.

## Instructor navigation

```
Dashboard · Clients · Programmes · Check-ins · Calendar · Messages · Groups · Content · Earnings · Profile
```

## Instructor dashboard

- Active clients
- New clients
- Check-ins awaiting review
- Clients requiring attention
- Today's sessions
- Missed sessions
- Unread messages
- Expiring subscriptions
- Weekly client adherence
- Instructor revenue

## Client list

| Column | Notes |
|---|---|
| Client ID | Stable, non-guessable |
| Name | |
| Goal | Fat loss / muscle gain / maintenance / fitness / habits |
| Current phase | Programme phase |
| Assigned programme | |
| Last active | |
| Last check-in | |
| Workout adherence | 7- and 28-day |
| Nutrition logging | Days logged / 7 |
| Current weight trend | Trend, not last reading |
| Subscription status | |
| Attention flag | Derived from alerts below |

Filters: Active · Trial · Paused · Churn risk · No activity · Check-in overdue · Fat-loss goal ·
Muscle-gain goal · Payment overdue · Injury reported

## Client 360

The `client_id` page is a complete profile, not a chart.

**Header** — photo/avatar, name and client ID, age, goal, programme, membership, start date,
coach, next appointment, risk and attention badges.

**KPI cards** — trend weight, waist change, body-fat estimate, workout adherence, nutrition
logging days, average protein, steps, sleep, weekly check-in score.

**Tabs**

| Tab | Contents |
|---|---|
| Overview | Current goals, this week's progress, coach tasks, recent activity, alerts, next actions |
| Body | Weight trend, measurements, 3D scan, progress photos, scan comparison, notes |
| Nutrition | Calories, macros, micronutrients, meal logs, logging consistency, hunger, instructor feedback |
| Training | Programme, completed workouts, exercise history, strength trends, personal records, pain reports |
| Habits & recovery | Sleep, steps, water, stress, mood, daily habits |
| Check-ins | Weekly questionnaire, progress history, coach response, plan changes, next check-in |
| Messages | Direct chat, file sharing, voice message, video consultation history |
| Notes | Private instructor notes, tasks, follow-up reminders, referral notes |
| Payments | Current package, payment status, renewal, invoice, appointment purchases |

Body photos and scans are only visible if the member granted **coach access** — the grant is
per-coach, revocable, and every view is audited.

## Instructor alerts

The system flags; **the coach decides**. The system never draws a medical conclusion.

| Signal | Flag |
|---|---|
| No activity for several days | Attention |
| Multiple missed workouts | Attention |
| No food logs | Attention |
| Rapid weight change | Attention + safety review |
| Repeated pain report | **Safety** — review before next session |
| Very low reported calories | **Safety** — possible under-eating or mis-logging |
| Low mood or poor recovery | Attention |
| Overdue check-in | Attention |
| Payment failure | Billing |
| Negative feedback | Retention |

## Coach AI assistant (later)

An instructor copilot that can:

- Summarise the client's last seven days
- Draft a supportive message
- Identify declining adherence
- Suggest programme alternatives
- Prepare a check-in summary
- Compare current and previous weeks
- Identify missing information

**The instructor approves every plan change.** The copilot drafts; it never sends, never edits
a programme directly, and never writes a clinical statement. Every accepted suggestion is logged
with who approved it.

## Nutritionist portal

Do not automatically give every trainer the same permissions as a qualified nutrition professional.

| Feature | Notes |
|---|---|
| Assigned clients | Separate assignment from coaching |
| Food-log review | Full detail including micronutrients |
| Nutrition assessment | Structured intake |
| Allergies and restrictions | Also surfaced to the food logger |
| Meal-plan builder | |
| Recipe builder | |
| Macro and micronutrient analysis | |
| Meal feedback | |
| Consultation calendar | |
| Progress notes | |
| Laboratory-document upload | Highly sensitive — separate consent and retention rules |
| Client messaging | |
| Referral to doctor | Structured hand-off, not a chat message |
| Professional credentials | Verified by admin before the role is granted |

**Role separation:** a trainer can monitor basic adherence (did they log, did they hit protein).
Clinical or specialised nutrition work — restriction plans, lab interpretation, medical
conditions — requires the nutritionist role. See the RBAC matrix in
[Data model & permissions](15-data-model-permissions.md).

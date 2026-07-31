# 11 — Analytics, retention & churn

## Start simple — do not train a churn model on 100 users

With roughly 100 pilot users there is not yet enough reliable historical churn behaviour to
train anything useful. A model fitted to 100 users mostly learns noise, and it will be
confidently wrong in a way that hides the real problem.

Start with:

- Cohort analysis
- Retention charts
- **Rule-based risk scoring**
- Exit survey
- Payment-failure monitoring
- User interviews

After enough historical users and several subscription cycles, train a churn model from the
same behavioural events you were already logging.

## Core product metrics

### Acquisition
New registrations · Acquisition source · Cost per registration · Referral conversions

### Activation
Completed onboarding · Logged first meal · Completed first workout · Joined first challenge ·
Completed first check-in · Connected with a coach

> Define **activation** as a single, defensible event. Recommendation for the pilot:
> *completed onboarding + logged 3 days in the first week*. Everything else is a step toward it.

### Engagement
Daily active users · Weekly active users · Monthly active users · Food logs per week ·
Workouts per week · Lessons completed · Community engagement · Gym searches and bookings

### Retention
Day 1 · Day 7 · Day 30 · Weekly cohort retention · Paid renewal rate · Programme completion rate

### Revenue
Monthly recurring revenue · Average revenue per user · Trial-to-paid conversion ·
Failed payments · Refunds · Revenue by product · Revenue by coach · Revenue by partner ·
Marketplace commission

### Outcomes
Median weight-trend change · Median waist change · Strength improvement · Attendance ·
Workout adherence · Nutrition adherence · Habit completion · User-reported energy and confidence

Outcomes are the metrics that justify the price and win the corporate contracts.
Report them as medians with ranges, never as best-case testimonials.

## Rule-based churn-risk score

| Signal | Points |
|---|---|
| No app open for 7 days | 30 |
| No food log for 4 days | 15 |
| Two workouts missed | 15 |
| Weekly check-in missed | 10 |
| Coach message ignored (48h) | 10 |
| Subscription payment failed | 25 |
| Community activity stopped (was active, now 14 days silent) | 5 |
| Negative satisfaction response | 15 |
| Repeated programme pauses (≥2 in 60 days) | 10 |

| Total | Level | Action |
|---|---|---|
| 0–19 | Low | None |
| 20–39 | Medium | Automated nudge, surface in coach dashboard |
| 40–59 | High | Coach outreach task created |
| 60+ | **Critical attention** | Human contact within 48h; retention offer if appropriate |

Rules beat models here because they are explainable to a coach: *"this member has not logged
for four days and missed their check-in"* is actionable. *"0.71 churn probability"* is not.

## Two separate outcome views

### A. Programme outcome dashboard (business admins)

Aggregated statistics only:

Number of participants · Completion rate · Median weight trend · Median waist change ·
Workout adherence · Nutrition adherence · Dropout rate · Satisfaction ·
Results by programme · by cohort · by coach · by acquisition channel

### B. Individual Client 360

For the assigned instructor, nutritionist, or an authorised support employee **only**.

> Do not allow every administrator to browse private body photos or 3D scans merely because
> they have an admin account.

## Coach scorecard — do not rank by kilograms

Ranking coaches by weight lost rewards unsafe behaviour: aggressive deficits, discouraging
food logging honesty, and pushing clients who should be resting.

Score coaches on:

Retention · Adherence · Satisfaction · Response time · Programme completion ·
**Safety incidents** · Strength and habit improvement

Weight change may appear as *context*, never as the ranking metric.

## Event taxonomy (log these from day one)

```
user_registered, onboarding_completed, plan_created,
food_logged{method}, meal_window_missed,
workout_started, workout_completed, workout_skipped, pain_flagged,
weight_logged{source}, measurement_logged, scan_created{provider,confidence},
checkin_started, checkin_completed, plan_adjusted{decision,by},
lesson_started, lesson_completed, quiz_answered,
post_created, reaction_given, report_submitted,
challenge_joined, challenge_completed, points_earned{action},
venue_viewed, lead_requested, booking_created, booking_cancelled, checked_in,
subscription_started, payment_succeeded, payment_failed, subscription_paused, subscription_cancelled,
coach_message_sent{by}, appointment_booked, appointment_missed,
consent_changed{scope,value}, data_exported, account_deleted,
privileged_read{table,subject_id,reason}
```

Every event carries `user_id` (or `actor_id`), `occurred_at`, `platform`, `app_version`.
This single list is what makes both the rule-based score today and the ML model in two years possible.

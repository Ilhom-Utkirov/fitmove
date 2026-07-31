# 13 — Health & wearable integrations

Later phases let members connect Apple Health, Android Health Connect, smart watches,
smart scales and heart-rate devices.

## Data to import

| Data | Apple HealthKit | Android Health Connect | Use in FitMove |
|---|---|---|---|
| Steps | ✔ | ✔ | Today KPI, challenges, activity multiplier sanity check |
| Distance | ✔ | ✔ | Cardio log |
| Workouts | ✔ | ✔ | Auto-fill workout log, adherence |
| Sleep | ✔ | ✔ | Check-in input, recovery flags |
| Heart rate | ✔ | ✔ | Session intensity |
| Resting heart rate | ✔ | ✔ | Recovery trend |
| Weight | ✔ | ✔ | Trend weight (source: scale) |
| Body-fat percentage | ✔ | ✔ | Body-fat estimate (source: scale, medium confidence) |
| Active energy | ✔ | ✔ | Context only — **never** added back to the calorie budget automatically |
| Workout routes | ✔ | ✔ | Outdoor sessions, hiking groups |

Apple HealthKit acts as a central health-and-fitness repository; Android Health Connect supports
activity, sleep, nutrition, workouts and body-measurement data types.

## Rules

1. **Users choose which data categories they share** — per category, not all-or-nothing,
   and revocable at any time.
2. **Never silently increase the calorie target from tracker-reported burn.** Tracker energy
   estimates are noisy; feeding them into the budget produces a stall the member cannot explain.
   Show activity as context, and let the weekly check-in adjust the target from the weight trend.
3. **Record the source and confidence** for every imported measurement, exactly as with scans.
4. **Deduplicate.** A workout logged in FitMove and mirrored from a watch is one workout.
   Match on time window + type, prefer the FitMove log, mark the other as `mirrored`.
5. **Write-back is opt-in and minimal.** Writing workouts and weight back to the platform health
   store is useful; writing nutrition is usually not.
6. Health-store data may be subject to platform review requirements — do not use it for
   advertising or share it with employers or partners under any circumstance.

## Sync architecture

```
device / platform store
        │  (user-granted scopes)
        ▼
  sync adapter  ──►  raw_health_sample(id, user_id, source, type, value, unit,
        │                              started_at, ended_at, external_id, model_version)
        │
        ▼
  normaliser  ──►  daily_metric(user_id, date, steps, sleep_min, rhr, active_kcal, weight, bodyfat, sources jsonb)
```

Keep raw samples separately from the normalised daily rollup so a change in normalisation logic
can be replayed without asking members to re-sync.

## Manual fallback — always keep it

Wearables are not universal in the pilot market. Every metric a device can provide must remain
manually enterable, and the UI must not imply a device is required.

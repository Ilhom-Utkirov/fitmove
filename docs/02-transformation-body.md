# 02 — Transformation & body

## Rename the page

"Fat Loss" is a goal, not a module. The page is **Transformation** (or **Plan & Progress**).
Fat loss stays as the *selected goal*; the module must support:

- Fat loss
- Muscle gain
- Weight maintenance
- Improved fitness
- Better health habits

## A. Current transformation

Shown at the top of **My Plan**:

| Field | Source |
|---|---|
| Starting date | Onboarding |
| Starting weight | Onboarding |
| Current trend weight | Exponentially-weighted average of scale weights (α ≈ 0.25) |
| Target range | Goal weight ± 1.5 kg — a range, never a single number |
| Current programme phase | Programme engine |
| Estimated milestone period | Trend rate → weeks to target, expressed as a *range* |
| Weekly target | Plan (e.g. −0.5 kg/week) |
| Adherence score | Logging + workouts + habits over the last 7 days |

**Never show a single-day scale weight as "your weight".** Daily weight swings 1–2 kg on water
alone. Show the trend line prominently and the raw readings as faint dots.

### Calorie and macro targets

Mifflin-St Jeor BMR → activity multiplier → goal adjustment.

```
BMR (male)   = 10·kg + 6.25·cm − 5·age + 5
BMR (female) = 10·kg + 6.25·cm − 5·age − 161
TDEE         = BMR × activity (1.2 / 1.375 / 1.55 / 1.725)
Target kcal  = TDEE + goal delta   (fat loss −20%, floor at BMR × 1.1)
Protein      = 1.8 g/kg bodyweight (fat loss) / 2.0 (muscle gain)
Fat          = 25% of target kcal
Carbs        = remainder
```

The app must show **how the number was calculated** and let the user or their coach override it.

## B. 3D body viewer

### Functions

- Rotate the avatar 360°
- Front, side and back views
- Compare two dates
- Transparent overlay of the two dates
- Measurement markers — waist, hip, chest, thigh, arm
- Timeline slider
- "What changed?" summary
- Private sharing with instructor
- Optional public transformation card

### Rules — these are hard requirements

1. **Do not present an estimated body-fat percentage as exact medical truth.**
2. **Show the measurement source**: scale, manual tape measurement, photo estimate, or professional scan.
3. **Display a confidence level** where appropriate (high / medium / low).
4. **Require standard conditions**: clothing, lighting, distance and pose.
5. **Keep body images private by default.**
6. **Separate permissions** for coach access and for public sharing.
7. **Allow the user to delete original images** — deletion must remove derived files too.
8. **Store scan history by model version**, because algorithms change and old estimates must
   not be silently re-interpreted by a new model.

### Pilot scope

Existing products in this space take two paths: a phone-based scan from front and side poses,
and a hardware-assisted workflow producing 3D avatars with circumference and body-composition
reports. Both change fast.

**Therefore BodyScan must be an isolated module behind an interface**, so the capture technology
can be swapped without touching the rest of the app.

Build for the first pilot:

1. Standardised front-and-side photo capture (guides, same distance, same light)
2. Manual tape measurements
3. Progress photo comparison
4. A simple body silhouette / avatar driven by measurements
5. Full 3D scanning as the **next** phase

This ships the complete progress workflow without waiting for a perfect 3D model.

### Module interface

```
BodyScanProvider
  capture(session)        -> RawCapture      // photos, or device output
  analyse(RawCapture)     -> ScanResult
  ScanResult = {
    provider, modelVersion, capturedAt,
    measurements: { waist, hip, chest, thigh, arm, ... },
    bodyFatEstimate?: { value, confidence: 'high'|'medium'|'low', method },
    avatar?: { format, url },
    images: [{ id, url, private: true }]
  }
```

Implementations: `ManualProvider` (tape + photos, pilot), `PhotoProvider` (front/side model),
`HardwareProvider` (partner scanner). The app only ever reads `ScanResult`.

### Data model sketch

```
body_scan(id, user_id, provider, model_version, captured_at,
          measurements jsonb, bodyfat_value, bodyfat_confidence, bodyfat_method,
          avatar_url, created_at, deleted_at)
body_scan_image(id, scan_id, storage_key, is_original, deleted_at)
body_share_grant(id, user_id, grantee_role, grantee_id, scope, granted_at, revoked_at)
```

Every read of `body_scan_image` by anyone other than the owner writes an audit row.

## What "What changed?" should say

Generated from measurement deltas, never from a photograph:

> Since 12 May: trend weight −3.4 kg, waist −4 cm, chest −1 cm.
> Waist is falling faster than weight — that usually means the change is mostly fat.
> Measurements: manual tape (medium confidence).

Never: *"your cortisol is high"*, *"you have visceral fat"*, *"your metabolism is damaged"*.

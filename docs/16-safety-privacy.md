# 16 — Safety, privacy & consent

This document exists because the product touches bodies, food, young people and health claims.
Everything here is a requirement, not a preference.

## Health-claim boundaries

**The app may:** educate about energy balance, protein, fibre, sleep, stress, recovery, training
principles, and habit building; report what the member logged; describe trends in their own data.

**The app may never:** diagnose a condition, infer a hormonal disorder from behaviour or body
shape, interpret lab results automatically, recommend medication or supplements as treatment,
or promise a specific medical outcome.

### The cortisol rule

> The application must not tell a person: *"Your cortisol is high because you gained abdominal fat."*

Cortisol disorders require proper clinical assessment through blood, urine or saliva testing.
The app educates about stress, sleep and recovery — it does not diagnose. The same applies to
insulin resistance, thyroid function and testosterone.

### Escalation triggers

Show a "please speak to a doctor" panel — and notify the assigned coach — when a member reports:

- Rapid unexplained weight change
- Chest pain, fainting, or severe shortness of breath during exercise
- Repeated sharp joint pain
- Very low reported intake sustained over a week
- Signs of disordered eating (see below)
- Pregnancy, diabetes, or a chronic condition during onboarding → conservative defaults

## Body image and eating-disorder safety

1. No leaderboard ranks weight lost, calories eaten, or body-fat percentage.
2. Calorie targets have a hard floor (`BMR × 1.1`); the UI refuses to go lower and explains why.
3. Repeated very-low logging or a rapid loss rate triggers a supportive, non-judgemental check
   and a coach flag — never an automatic further restriction.
4. Body photos are private by default and never appear in a feed without explicit per-post consent.
5. Before/after content in the community is moderated, and "results not typical" context is required.
6. Members can hide their own weight number from the UI entirely and work from measurements
   and habits instead.

## Minors

If the platform is open to under-18s (a youth fitness movement implies it will be):

- Age gate at onboarding.
- Under-16: guardian consent required, community posting restricted, no public sharing,
  no body-fat estimate, no calorie deficit — habit and activity goals only.
- 16–17: conservative defaults, no aggressive deficit, guardian-visible summary optional.
- No targeted advertising to minors, ever.
- Coaches working with minors require verification.

## Consent model

Separate, individually revocable consents — never one bundled checkbox:

| Consent | Default | Notes |
|---|---|---|
| Terms & privacy | Required | |
| Health data processing | Required to use body features | Explains exactly what is stored |
| Progress photos | Off | Local/private storage, never public |
| Coach access to body data | Off | Per coach, revocable |
| Coach access to body **media** | Off | Separate from the above |
| Public transformation sharing | Off | Per post |
| Community participation | Off | |
| Marketing communications | Off | |
| Corporate programme participation | Off | Shows exactly what the employer sees |
| Research / aggregate reporting | Off | Anonymised, k-anonymity enforced |

Every consent change is written to the audit log with timestamp and version of the text shown.

## Data rights

- **Export** — machine-readable archive of everything, delivered as a job with visible status.
- **Delete** — see the deletion rules in [Data model & permissions](15-data-model-permissions.md).
- **Access log** — the member can see who accessed their body data and when.
- **Correction** — the member can correct profile and measurement data; corrections are versioned.

## Retention

| Data | Retention |
|---|---|
| Progress photos & scans | Until deleted by the member; originals deletable independently of derived data |
| Logs (food, training, habits) | Life of account + 12 months |
| Messages | Life of account |
| Invoices & payments | Statutory period |
| Audit log | Statutory period, append-only |
| Raw health-store samples | 24 months, then rolled up |
| Support tickets | 24 months |

## Moderation & community safety

- Report → triage queue → decision → outcome recorded and appealable
- Auto-hold on first-time posters' body photos
- Prohibited: extreme diets, unverified supplement claims, medication advice, body shaming,
  contact harvesting, before/after content used to sell an unverified product
- Block and mute available to every member
- Coaches and partners are held to a higher standard, and violations affect their scorecard

## Security baseline

- Body media in a separate bucket with signed, short-lived URLs — never public
- Encryption at rest and in transit
- MFA required for `admin`, `support`, `ops`, and any account with `body_media:read`
- Least privilege by default; privileged reads require a stated reason
- Regular restore tests (a backup that has never been restored is not a backup)
- Incident response plan with a defined breach-notification path

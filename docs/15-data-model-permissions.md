# 15 — Data model & permissions

You do not need to build all six products immediately, **but the database and the permission
model must be ready for these roles from the first migration.**

## Roles

| Role | Scope |
|---|---|
| `member` | Own data only |
| `instructor` | Assigned clients, own programmes, own earnings |
| `nutritionist` | Assigned clients' nutrition + lab documents |
| `partner_staff` | One partner's venues, classes, bookings, payouts |
| `company_admin` | One company's aggregate reports and programme setup |
| `support` | Account, subscription, tickets — **no body data** |
| `admin` | Business administration; body data only with explicit grants |
| `ops` | Infrastructure only — **no member data** |

Roles are additive; a person can be both `member` and `instructor`.

## Data sensitivity classes

| Class | Examples | Rule |
|---|---|---|
| **S0 — public** | Display name, avatar, public transformation card | As published by the member |
| **S1 — account** | Email, phone, region, subscription, payments | Support + admin |
| **S2 — behavioural** | Logs, adherence, streaks, challenge progress | Member + assigned professional + aggregated admin |
| **S3 — body** | Weight, measurements, body-fat estimate | Member + assigned professional (granted) + `body_data:read` |
| **S4 — body media & clinical** | Progress photos, 3D scans, lab documents, coach conversations | Member + specifically granted professional. Never admin by default. Every read audited. |

## RBAC matrix

| Capability | member | instructor | nutritionist | support | admin | ops |
|---|:--:|:--:|:--:|:--:|:--:|:--:|
| Read own data | ✔ | ✔ | ✔ | ✔ | ✔ | ✔ |
| Read assigned client S2 | — | ✔ | ✔ | — | agg. | — |
| Read assigned client S3 | — | ✔ (granted) | ✔ (granted) | — | `body_data:read` | — |
| Read assigned client S4 | — | ✔ (granted) | ✔ (granted) | — | `body_media:read` + reason | — |
| Write programme | — | ✔ | — | — | ✔ | — |
| Write nutrition plan | — | basic only | ✔ | — | — | — |
| Read lab documents | — | — | ✔ | — | — | — |
| Message client | — | ✔ | ✔ | ✔ (ticket) | — | — |
| Read S1 / billing | own | — | — | ✔ | ✔ | — |
| Moderate content | — | own groups | — | ✔ | ✔ | — |
| Manage venues | — | — | — | — | ✔ | — |
| Read aggregate analytics | — | own clients | own clients | — | ✔ | — |
| Read infrastructure metrics | — | — | — | — | limited | ✔ |
| Read audit log | own | — | — | — | ✔ | integrity only |

## Member-controlled grants

```
share_grant(id, member_id, grantee_user_id, grantee_role, scope, granted_at, revoked_at, expires_at)
   scope ∈ { body_data, body_media, nutrition_logs, training_logs, messages }
```

Rules:
- A professional sees S3/S4 **only** through an active grant.
- Assigning a coach does not auto-grant body media — that is a separate, explicit consent.
- Grants are revocable in one tap and revocation is immediate.
- Grants expire when the coaching relationship ends.

## Audit

```
audit_log(id, actor_id, actor_role, action, subject_type, subject_id,
          reason, ip, user_agent, occurred_at, hash_prev, hash)
```

Audited actions: every S3/S4 read by a non-owner, consent changes, grant changes, data export,
account deletion, role changes, admin overrides, refunds, moderation decisions,
programme changes made by a copilot suggestion.

`hash_prev`/`hash` chain the log so tampering is detectable — this is the "audit-log integrity"
metric in the [operations portal](10-admin-operations.md).

## Core entity list

```
identity      user, role_assignment, session, consent, share_grant, audit_log
profile       profile, goal, plan, plan_change, onboarding_answer
body          weight_log, measurement, body_scan, body_scan_image
nutrition     food, food_portion, food_variant, food_log, saved_meal, hunger_log, meal_plan
training      exercise, programme, programme_day, programme_item, workout_log, set_log, personal_record
habits        habit, habit_log, daily_metric, raw_health_sample
coaching      coach_client, checkin, checkin_answer, coach_note, task, message, thread, appointment
community     post, comment, reaction, group, group_member, report, block
gamification  challenge, challenge_entry, team, points_ledger, reward, redemption
discovery     partner, venue, venue_photo, class_session, lead, booking, review, coach_profile, event
commerce      plan, subscription, invoice, payment, promo_code, referral, payout
corporate     company, company_member, department, company_challenge, aggregate_report
content       track, lesson, quiz_question, lesson_progress
ops           feature_flag, job, notification, notification_delivery
```

## Deletion

A delete request must remove or irreversibly anonymise: profile, body data and media, logs,
messages, community content (or reassign to "deleted member"), and health-store imports.

It must retain, for legal/financial reasons only: invoices, payments, and audit rows —
with the subject reduced to a non-reversible identifier.

Deletion is a **job with a status the member can see**, not a silent flag.

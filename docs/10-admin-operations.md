# 10 — Admin & operations portals

**These are two different products.** Do not put sensitive infrastructure details inside the
normal business-admin dashboard, and do not put member body data inside an operations console.

## Admin portal navigation

```
Overview · Users · Instructors · Nutritionists · Gyms & partners · Corporate clients ·
Programmes · Challenges · Community moderation · Education content · Food database ·
Exercise library · Bookings & events · Payments · Marketplace · Marketing & referrals ·
Analytics · Support · Safety · Audit logs · Settings
```

## Admin → Users page

### Table columns

User ID · Name · Phone/email · Region · Goal · Registration date · Onboarding status ·
Subscription · Assigned instructor · Last active · Activity in last 7 days ·
Activity in last 30 days · Churn-risk level · Payment status · Support status · Account status

### User detail tabs

Account · Subscription · Activity · Programme · Instructor · Payments · Bookings ·
Challenges · Support · Consent · Audit history

### The permission rule

**Sensitive body data must not appear by default for every administrator.**

| Data | Who can see it |
|---|---|
| Account, subscription, payments, support | Support and admin roles |
| Activity counts, adherence, churn risk | Support and admin roles |
| Weight, measurements, body-fat estimate | Assigned instructor / nutritionist; admin only with `body_data:read` |
| Progress photos, 3D scans | Assigned professional with an active member grant; admin only with `body_media:read` |
| Coach conversations | Participants only |
| Lab documents | Assigned nutritionist only |

Every access to the bottom four rows **creates an audit record** containing who, what, when,
and the stated reason. The audit log is append-only and visible to the member in
Profile → Privacy → "who accessed my data".

## Operations portal

A separate console for engineering. Expose selected metrics inside the admin dashboard if
useful, but run a dedicated observability system underneath rather than hand-building every
infrastructure chart.

### Application
Service status · Uptime · API request volume · p50 / p95 / p99 response time · Error rate ·
Crash rate · Current release version

### Database
Active connections · Slow queries · Database size · Replication status · Backup status ·
Restore-test status

*Backup status without a **restore test** is not a backup.*

### Background jobs
Queue depth · Failed jobs · Retry count · Delayed notifications · Image-processing jobs ·
Body-scan jobs

### Payments
Provider availability · Successful payments · Failed payments · Webhook failures ·
Duplicate-payment protection · Refund errors

### Notifications
Push delivery · SMS delivery · Email delivery · Telegram delivery · Failed notification reasons

### AI and 3D services
Model availability · Processing latency · GPU usage · Memory usage · Failed scans ·
Low-confidence results · AI request volume · **Cost per feature** · Model-version distribution

Cost per feature is the metric that decides whether an AI feature survives contact with the
business. Track it from the first day the feature ships.

### Storage
Progress-photo storage · 3D-model storage · Available space · Upload failures ·
File-integrity checks · Retention and deletion jobs

### Security
Failed logins · Suspicious access · Privileged admin actions · Data exports ·
Account deletions · Consent changes · Audit-log integrity

## Recommended tooling rather than building

| Need | Use |
|---|---|
| Metrics, traces, alerting | Managed observability (Grafana Cloud / Datadog / equivalent) |
| Error tracking | Sentry |
| Uptime | External synthetic checks |
| Log search | Managed log store with retention policy |
| Product analytics | See [Analytics & churn](11-analytics-churn.md) |

Build in-house only the operational views that mix business and system state — for example
"payment provider down → how many members are currently blocked from renewing".

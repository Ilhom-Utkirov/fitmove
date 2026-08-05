# 17 — MVP scope for the first 100 users

**Do not build the entire platform before testing retention.** Everything below is chosen
because it is required to answer one question: *do members keep using it after 30 days?*

## Member MVP

- [x] Registration and onboarding
- [x] Today dashboard
- [x] Fat-loss plan
- [x] Basic nutrition logging
- [x] Workout plan and logging
- [x] Weight, waist and progress photos
- [x] Weekly check-in
- [x] Community group
- [x] Challenge system
- [x] Coach messages
- [x] Subscription and payment
- [x] Privacy and consent

## Instructor MVP

- [x] Instructor dashboard
- [x] Client list
- [x] Client 360
- [ ] Workout-plan builder
- [x] Check-in review
- [x] Messaging
- [x] Notes and alerts
- [ ] Calendar

## Admin MVP

- [x] Users
- [x] Instructors
- [ ] Programmes
- [ ] Content
- [ ] Payments
- [x] Basic funnel
- [x] Retention cohorts
- [x] Rule-based churn risk
- [ ] Support
- [x] Audit logs

*(Checkboxes reflect what exists in this repository as a working prototype — see
[Implementation status](19-implementation-status.md). Unchecked items are specified but not built.)*

## Simplified discovery MVP

Instead of building a full booking marketplace immediately:

1. Add **20–50 curated gyms**
2. Show map, filters and verified information
3. Add **"Request trial"**
4. Send leads **manually**
5. **Measure demand**
6. Build full booking and QR check-in **after gyms begin paying or sharing commission**

## Explicitly out of scope for the pilot

| Deferred | Why |
|---|---|
| Full 3D body scan | Expensive, and the photo + tape workflow proves the loop |
| Camera form analysis | Safety risk if wrong; no retention evidence yet |
| Churn ML model | Not enough historical churn data at 100 users |
| Online booking + QR check-in | Build after leads prove demand |
| Corporate portal | Needs a working member product to sell |
| Marketplace | Needs supply and trust first |
| Barcode / photo / voice logging | Search + favourites + copy-yesterday covers most logging |
| Native mobile apps | Web first; push via browser during the pilot |

## Pilot success criteria

| Metric | Target |
|---|---|
| Onboarding completion | ≥ 80% of registrations |
| Activation (onboarded + 3 logged days in week 1) | ≥ 50% |
| Day-7 retention | ≥ 45% |
| Day-30 retention | ≥ 25% |
| Weekly check-in completion | ≥ 40% of active members |
| Members with a coach who complete 4 check-ins | ≥ 60% |
| Median 8-week waist change (fat-loss goal, active members) | ≥ −3 cm |
| Safety incidents | 0 |

If Day-30 retention misses badly, **do not add modules** — interview the members who left.
The rule-based churn score plus the exit survey is how you find out which of Food, Train,
Coach or Community is actually carrying the product.

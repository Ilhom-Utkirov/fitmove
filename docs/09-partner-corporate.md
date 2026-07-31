# 09 — Gym partner & corporate portals

## Gym partner portal

A gym needs its own business interface. Listing their phone number is not a product —
saving them work is.

### Gym dashboard

Profile views · Leads · Bookings · Check-ins · Cancellation rate · Occupancy · Revenue ·
Reviews · Conversion rate · Payout status

### Management modules

| Module | Contents |
|---|---|
| Locations | Multiple venues under one partner account |
| Photos | Upload, order, verification status |
| Facilities | Shower, locker, sauna, parking, accessibility, child-friendly |
| Equipment | Searchable list — drives filters in Discover |
| Opening hours | Including 24/7 and special days |
| Classes | Title, activity, trainer, capacity, recurrence |
| Trainers | Profiles, languages, specialities |
| Capacity | Per class and per venue |
| Pricing | Day pass, packages, memberships |
| Trial offers | The MVP conversion mechanic |
| Promotions | Time-boxed, labelled |
| Membership packages | |
| Booking rules | Cut-off, cancellation window, no-show policy |
| QR check-in | Phase 3 |
| Reviews | Read, respond, report |
| Payouts | Statement, status, tax documents |
| Reports | Leads by source, conversion, busiest hours |

### Partner economics

The partner portal is what converts a directory listing into a subscription. Sequence:
free verified listing → paid leads → booking commission → management subscription.

## Corporate wellness portal

Potentially one of the strongest revenue modules: one signature covers hundreds of members,
and the buyer has a budget line for it.

### Employer features

- Create company programme
- Invite employees
- Create departments and teams
- Launch challenges
- Schedule events
- Allocate wellness budget
- Offer gym access
- Award prizes
- View participation
- View anonymous aggregate results
- Manage invoices
- Download management reports

### The privacy rule — absolute

| Employers **may** see | Employers **may never** see |
|---|---|
| Participation rate | Individual weight |
| Attendance | Body-fat percentage |
| Challenge completion | Food logs |
| Satisfaction scores | Body photos |
| Aggregate trends | Private coach conversations |
| | Medical information |

Implementation requirements:

1. All corporate reporting runs through an aggregation layer that **cannot** return
   individual health rows — enforced in the query layer, not in the UI.
2. Minimum cohort size (e.g. **k ≥ 8**) before any aggregate is displayed; otherwise show
   "not enough participants to report".
3. Suppress small-group breakdowns that could re-identify a person (a 3-person department).
4. Employees see, at enrolment, exactly what their employer will and will not receive.
5. Leaving the company programme does not delete the member's personal account or data.

Getting this wrong is not a bug — it is the kind of failure that ends the company.

## Data model sketch

```
partner(id, type, legal_name, status, payout_account, verified_at)
partner_user(partner_id, user_id, role)             -- gym staff
company(id, name, contract_start, seats, budget, hr_contact_id)
company_member(company_id, user_id, department_id, joined_at, left_at)
company_challenge(id, company_id, challenge_id)
aggregate_report(id, company_id, period, metrics jsonb, min_cohort_size, generated_at)
payout(id, partner_id, period, gross, commission, net, status, paid_at)
```

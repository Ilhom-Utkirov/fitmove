# 05 — Discover & marketplace

1Fit has already proven that users in Uzbekistan will browse gyms, studios and activities —
yoga, martial arts, dance, swimming — inside a single discovery experience. Discovery is the
strongest marketplace asset FitMove can own.

## Expand "Gym search" into Discover

```
Discover
├── Find a gym
├── Find a trainer
├── Find a nutritionist
├── Find a workout partner
├── Find a local community
├── Find a class
├── Find an event
├── Find a hiking group
├── Find a football team
└── Find healthy food nearby
```

## Search interface

- Map view
- List view
- "Near me"
- Search by district
- Search by gym or activity
- Sort by distance, rating or price

## Filters

| Group | Values |
|---|---|
| Commercial | Price, trial session available, personal trainer available |
| Location | Distance, district, open now, 24/7 |
| Audience | Women-only, men-only, mixed, child-friendly, accessibility |
| Activity | Gym, swimming, boxing, MMA, yoga, pilates, dance, football, cross-training |
| Facilities | Parking, shower, locker, sauna |
| People | Trainer language |

## Gym profile page

- Verified photos
- Address and route
- Working hours
- Facilities
- Equipment list
- Class timetable
- Trainers
- Prices and packages
- Trial offer
- Current promotions
- User reviews
- Cancellation rules
- Busy hours
- Book button
- QR check-in

## Revenue from discovery

| Model | When it becomes possible |
|---|---|
| Fee per qualified lead | Immediately — this is the MVP model |
| Booking commission | After online booking exists |
| Membership commission | After booking + attribution exist |
| Sponsored listing (**visibly marked as sponsored**) | Once there are enough listings to rank |
| Gym management subscription | Once the partner portal saves them work |
| QR attendance system fee | After QR check-in ships |
| Corporate gym-pass commission | Phase 4, with the corporate portal |
| Premium verified profile | Any time after verification exists |
| Advertising inside relevant search results | Only with clear labelling |

**Sponsored placement must always be labelled.** An unlabelled paid ranking destroys the trust
that makes the discovery layer valuable in the first place.

## MVP — do not build the booking marketplace first

1. Add **20–50 curated gyms** with verified information.
2. Show map, filters and profiles.
3. Add a **"Request trial"** button.
4. Send those leads to gyms **manually**.
5. Measure demand: profile views → lead requests → gyms that respond.
6. Build full booking and QR check-in **after gyms begin paying or sharing commission**.

This is the cheapest possible test of whether the marketplace has a business behind it.

## Data model sketch

```
venue(id, partner_id, name, district, lat, lng, hours jsonb, facilities[], equipment[],
      is_verified, is_sponsored, rating, price_from, trial_offer, cancellation_policy)
venue_photo(id, venue_id, url, is_verified)
class_session(id, venue_id, title, activity, trainer_id, starts_at, capacity, booked, price)
lead(id, user_id, venue_id, type, status, created_at, responded_at)
booking(id, user_id, session_id, status, price, commission, qr_token, checked_in_at)
review(id, user_id, venue_id, rating, text, status, moderated_by)
coach_profile(id, user_id, specialities[], languages[], experience_years, rating, price_from,
              accepts_online, accepts_in_person, verified_credentials)
event(id, organiser_id, title, type, starts_at, district, capacity, price, is_family)
```

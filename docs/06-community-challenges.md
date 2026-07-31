# 06 — Community, challenges & rewards

The goal is a **culture**, not a feed. That makes this module essential rather than optional.

## Community features

- Transformation stories
- Daily accountability posts
- Local district groups
- Beginner groups
- Women-only groups
- Walking groups
- Running groups
- Gym groups
- Team challenges
- Comments and reactions
- Save and share
- Report harmful content
- Follow users
- Private accountability circles
- Workout-partner matching

## Leaderboards — the ethics matter

**Do not rank people by:**

- Most kilograms lost
- Lowest calories consumed
- Lowest body-fat percentage

Those three leaderboards reward disordered behaviour, and in a youth product they are dangerous.

**Rank by:**

- Most consistent attendance
- Most completed habits
- Most workouts completed
- Most team encouragement
- Most steps
- Longest sustainable streak
- Community contribution

Everything on that list is something a beginner can win at on their first week, which is
also why it retains users better.

## Challenges

Examples that fit the market:

- 10,000 steps for 30 days
- Three workouts per week
- No sugary drinks challenge
- Family walking month
- Office-versus-office challenge
- Tashkent district challenge
- Beginner running challenge
- Ramadan consistency challenge
- Mountain preparation challenge
- Sleep consistency challenge

Each challenge has: type, metric, duration, team or individual, reward, sponsor, rules,
and a fair-play policy (what counts, what does not, how disputes are handled).

## Rewards

- Gym trial
- Free class
- Healthy meal
- Event ticket
- Coach consultation
- Sports merchandise
- Membership discount
- Sponsor prize
- FitMove badge

## FitPoints

Users earn points for:

| Action | Points |
|---|---|
| Daily check-in / opening and logging | 5 |
| Attending a workout | 20 |
| Completing a lesson | 10 |
| Participating in an event | 50 |
| Helping a teammate (encouragement that gets acknowledged) | 5 |
| Maintaining a habit streak (per 7 days) | 25 |
| Referring a member who becomes active | 100 |

Points are redeemed through partners. **This turns free products into earned rewards rather
than unconditional giveaways** — the partner gets a motivated visitor, not a discount hunter.

Guardrails: daily caps per action, no points for self-reported weight change, anti-fraud
review on referrals, and points expire after 12 months.

## Moderation

Required from day one, not later:

- Report → queue → reviewer decision → outcome recorded
- Auto-hold on first-time posters' before/after photos
- Block and mute
- Banned-content policy: extreme diets, unverified supplements, medication advice,
  body-shaming, contact-details harvesting
- Under-18 protections — see [Safety & privacy](16-safety-privacy.md)

## Data model sketch

```
post(id, author_id, group_id, type, body, media[], status, created_at)
reaction(id, post_id, user_id, kind)
comment(id, post_id, author_id, body, status)
group(id, name, kind, district, is_private, is_women_only, member_count)
group_member(group_id, user_id, role, joined_at)
challenge(id, title, metric, target, starts_at, ends_at, is_team, sponsor_id, reward_id)
challenge_entry(id, challenge_id, user_id, team_id, progress, rank)
points_ledger(id, user_id, action, points, ref_type, ref_id, created_at)
report(id, reporter_id, target_type, target_id, reason, status, reviewer_id, decided_at)
```

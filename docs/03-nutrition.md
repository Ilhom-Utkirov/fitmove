# 03 — Nutrition

The reference behaviour is MacroFactor: **fast logging** plus **targets that adapt at the weekly
check-in** based on what was actually logged and what the weight trend did.

## Logging methods

| Method | Priority | Status |
|---|---|---|
| Search | MVP | ✅ |
| Recent foods | MVP | ✅ |
| Favourites | MVP | ✅ |
| Saved meal | MVP | ✅ |
| Copy yesterday | MVP | ✅ |
| Barcode | P1 | ⬜ |
| Food-label scan | P2 | ⬜ |
| Photo | P2 | ⬜ |
| Voice (Uzbek / Russian) | P1 | ⬜ |
| Custom recipe | MVP | ✅ (28 recipes; user recipes ⬜) |
| Restaurant menu | P2 | ⬜ |
| Instructor-created meal template | P1 | ⬜ |

Every method must reach a logged entry in **under 10 seconds** for a food the user has eaten before.
If logging is slow, logging stops, and the whole adaptive system loses its input.

## Uzbekistan food database

This is a genuine differentiator. A global database that does not know what *osh* is will
be abandoned in a week.

Required local entries (minimum viable set):

| Food | Notes |
|---|---|
| Osh (plov) | Homemade and restaurant variants — they differ a lot |
| Somsa | Meat, potato, pumpkin |
| Non (lepyoshka) | Per slice and per whole flatbread |
| Manti | Per piece |
| Lag'mon | Soup and fried variants |
| Shashlik | Lamb, beef, chicken — per skewer |
| Mastava | Per bowl |
| Qatiq | Per glass |
| Chuchvara | Per bowl |
| Norin | Per plate |
| Dimlama, sho'rva, achichuk, suzma, kaymak, halva | Common accompaniments |
| Local dairy | Regional brands |
| Packaged foods sold in Uzbekistan | Barcode-linked, community-submitted, admin-verified |

## Portion units

Every food supports:

`grams · serving · piece · bowl · plate · spoon · glass · slice`

**Do not pretend every plate of osh has the same calories.** Each food defines named portions:

```
osh: {
  per100g: { kcal: 200, p: 7, c: 22, f: 9 },
  portions: [
    { name: 'Small serving',    grams: 250 },
    { name: 'Standard serving', grams: 350, default: true },
    { name: 'Large serving',    grams: 450 },
    { name: 'Custom grams',     grams: null }
  ],
  variants: [
    { name: 'Homemade',   factor: 1.00 },
    { name: 'Restaurant', factor: 1.20 }   // more oil, more fat
  ]
}
```

The logging sheet shows the portion picker *before* the numbers, so the user is choosing a
real-world amount rather than guessing grams.

## Nutrition dashboard

- Calories consumed
- Calories remaining
- Protein, carbohydrates, fat
- Fibre
- Water
- Important micronutrients (iron, calcium, vitamin D, sodium — P1)
- Meal distribution across the day
- Seven-day average
- Logging consistency (days logged / 7)
- Hunger and fullness rating
- Instructor comments

## Smart adjustment

The application **must not punish a user for missing a target.**

At the weekly check-in the engine compares planned intake, logged intake and the weight trend,
then produces one of a small set of decisions:

| Situation | Decision | Message |
|---|---|---|
| Trend moving at expected rate | **Hold** | "Your weight trend is moving at the expected rate. No calorie change is needed." |
| Trend stalled ≥ 2 weeks, logging < 5 days/week | **Review inputs first** | "Progress has slowed for two weeks. Before reducing calories, let us review logging consistency, activity, sleep and hunger." |
| Trend stalled ≥ 2 weeks, logging ≥ 5 days/week, hunger low | **Small deficit increase** | "Logging looks solid and hunger is manageable — we'll reduce by 100 kcal and re-check next week." |
| Trend stalled, hunger high or sleep poor | **Diet break / hold** | "Hunger and sleep are the limiter right now, not calories. We'll hold your target and focus on sleep and protein this week." |
| Trend falling faster than target | **Increase calories** | "You're losing faster than planned. We'll add 150 kcal to protect muscle and energy." |
| Logging < 3 days/week | **No change possible** | "There isn't enough data to adjust safely. Aim for 5 logged days this week." |

Rules:
- Never reduce below `BMR × 1.1`.
- Never change the target more than once per week.
- Never change the target on a single day's weight.
- The coach can always override, and the override is recorded with a reason.

## Data model sketch

```
food(id, name_en, name_uz, name_ru, brand, per100g jsonb, verified, source, created_by)
food_portion(id, food_id, name, grams, is_default)
food_variant(id, food_id, name, factor)
food_log(id, user_id, date, meal, food_id, portion_id, variant_id, grams, kcal, p, c, f, fibre, logged_at, method)
saved_meal(id, user_id, name, items jsonb)
hunger_log(id, user_id, date, hunger_1_5, fullness_1_5)
```

`food_log` stores the computed macros as well as the reference, so historical logs do not change
when a food's data is corrected later.

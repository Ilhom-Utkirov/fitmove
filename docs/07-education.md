# 07 — Education

Education matters, but it must be a **learning system**, not a random blog. A blog gets read
once; a track gets finished, and finishing changes behaviour.

## Learning tracks

### Fat-loss foundations
Energy balance · Healthy weight-loss pace · Protein · Fibre · Portion size · Hunger management ·
Plateaus · Weekend eating · Restaurant choices

### Exercise foundations
Strength training · Cardio · Progressive overload · Recovery · Warm-up · Technique · Beginner mistakes

### Sleep and recovery
Sleep routine · Stress · Recovery days · Fatigue · Training intensity

### Hormones and health
Cortisol · Insulin · Thyroid · Appetite hormones · Menstrual cycle · Testosterone · Menopause

### Behaviour
Motivation versus systems · Emotional eating · Environment design · Relapse recovery ·
Habit building · Social pressure

## Lesson structure

Every lesson contains, in this order:

1. Three-to-five-minute explanation
2. **Why this matters** — the practical consequence
3. **Myth versus fact**
4. **Practical action** — one thing to do today
5. Short quiz
6. Related habit (links into the habits module)
7. Sources
8. Medical-review status
9. Last-reviewed date

Lessons without a review status and a review date do not publish. This is what separates a
health product from a content farm.

## The cortisol rule

The application **must not** tell a person:

> "Your cortisol is high because you gained abdominal fat."

Cortisol disorders require clinical assessment and are evaluated through blood, urine or saliva
testing. The app may educate about stress, sleep and recovery. It must not diagnose elevated
cortisol from behaviour, photographs or body shape.

The cortisol lesson therefore says, in the lesson itself:

> **What this lesson will not do:** it will not tell you your cortisol is high. Nobody can know
> that from a photo, a waistline or an app. Cortisol problems are diagnosed with blood, urine or
> saliva tests ordered by a doctor. If you have unexplained rapid weight gain, purple stretch
> marks, muscle weakness or very high blood pressure, see a doctor — not an app.

The same pattern applies to insulin, thyroid and testosterone lessons.

## Content operations

| Role | Responsibility |
|---|---|
| Content author | Writes the lesson to the structure above |
| Medical reviewer | Qualified professional; approves, rejects, or requests changes |
| Admin CMS | Publishing, scheduling, translation status, review expiry |
| Automatic | Flags lessons older than 18 months for re-review |

Translations (Uzbek, Russian, English) are tracked per lesson with an independent review status —
a translated health claim is still a health claim.

## Data model sketch

```
track(id, title, order, level)
lesson(id, track_id, order, title, body, why_it_matters, myth, fact, action,
       related_habit, sources[], read_minutes,
       review_status, reviewed_by, reviewed_at, review_expires_at, locale)
quiz_question(id, lesson_id, question, options[], correct_index, explanation)
lesson_progress(user_id, lesson_id, completed_at, quiz_score)
```

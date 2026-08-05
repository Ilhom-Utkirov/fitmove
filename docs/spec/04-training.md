# 04 — Training

The reference structure is Hevy: logging, progress tracking and social motivation are
**separate concerns** that share one exercise vocabulary.

## Workout programme

| Element | Notes |
|---|---|
| Training days | Which days of the week |
| Exercise order | Fixed per session |
| Sets and repetitions | Target ranges, not single numbers |
| Rest periods | Per exercise |
| Warm-up | Always present |
| Coach notes | Per exercise or per session |
| Exercise alternatives | For equipment or ability |
| Home / gym version | Same programme, two equipment paths |
| Beginner / advanced version | Same programme, two intensities |

## Workout logger

Fields captured per set:

- Previous performance (what you did last time — the single most useful number on the screen)
- Set completed
- Weight
- Repetitions
- Duration
- Distance
- RPE / effort
- Rest timer
- Personal record flag
- Notes
- **Pain or discomfort flag**

The pain flag is not decoration. It feeds the coach alert list ([Coaching portals](08-coaching-portals.md))
and it is the earliest signal of an injury that would otherwise end the membership.

## Exercise library

Each exercise needs:

- Video
- Target muscles
- Equipment
- Instructions
- Common mistakes
- Easier alternative
- Harder alternative
- Contraindications
- Home alternative

## Progress analytics

- Volume over time (sets × reps × weight)
- Strength trend per lift
- Personal records
- Workout frequency
- Muscle-group distribution
- Completion rate
- Estimated one-repetition maximum (Epley: `1RM ≈ w × (1 + r/30)`)
- Cardio pace and duration

## Camera-based form analysis — deferred

Eventually a camera model could identify squat depth, back position, knee movement, range of
motion, repetition count and tempo.

**This is not an MVP requirement.** Incorrect form feedback creates a real safety problem and
destroys trust the first time it is wrong. Ship it only when:

1. It can refuse to answer on low-confidence input.
2. It never contradicts an instructor's written instruction.
3. It carries a visible "not a substitute for a coach" boundary.
4. It has been reviewed on a representative range of bodies, camera angles and lighting.

Until then, use the exercise library's *common mistakes* section — cheap, safe and effective.

## Data model sketch

```
exercise(id, name, muscles[], equipment, video_url, instructions, mistakes[],
         easier_id, harder_id, home_alt_id, contraindications[])
programme(id, name, level, place, days_per_week, weeks, goal, author_id, is_template)
programme_day(id, programme_id, day_index, title)
programme_item(id, programme_day_id, exercise_id, order, sets, rep_low, rep_high, rest_sec, note)
workout_log(id, user_id, programme_id, date, duration_min, rpe, note, pain_flag)
set_log(id, workout_log_id, exercise_id, set_index, weight, reps, duration_s, distance_m, rpe, is_pr)
personal_record(id, user_id, exercise_id, metric, value, achieved_at)
```

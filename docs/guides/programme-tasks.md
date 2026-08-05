# Programmes are made of tasks

A workout programme is not a wall of text. It is a hierarchy the whole app
understands:

```
Programme            Fat Burner HIIT
└── Block            "The 6 moves"
    └── Task         Jumping jacks – 40s        ← ONE thing a member does and ticks off
    └── Task         Mountain climbers – 40s
    └── Task         40 seconds work / 20 seconds rest   (an instruction task — free text)
```

## 1. The two kinds of task

| Kind | Example | What the member sees |
|---|---|---|
| **Library task** | `Jumping jacks – 40s` | The exercise's photo (men/women/default), muscles, equipment, the ⚠️ avoid-if safety note, and 💡 guidance matched to their profile |
| **Free-text task** | `40 seconds work / 20 seconds rest` | The text with a 📌 — instructions, rest rules, anything |

A task becomes a library task simply by **starting with an exercise's name**
("Reverse lunges – 3 x 20" links to *Reverse lunge*). The Studio's programme
editor has a picker that inserts library tasks for you, and shows a
`library` / `text` badge on every row so you always know which kind it is.

The library itself is the **Exercises** table
(`data/exercises.csv`, Studio → 🤸 Exercises). One exercise defined once —
photos, how-to, mistakes, safety — is reused by every programme that names it.

## 1b. Every task has a photo demonstration — at least 3 photos

A library task carries a **photo sequence** (`photos` column — pipe-separated
paths, minimum three: start → movement → finish). Opening the exercise shows a
**player** that loops through the phases, with a **timeline scrubber**
(Start / Movement / Finish) to step through by hand. It pauses on hover and
respects `prefers-reduced-motion`. With fewer than 2 photos it falls back to
the single photo.

The files use suffix naming in the same folder — `pushup.jpg`, `pushup_2.jpg`,
`pushup_3.jpg` — and `node scripts/get-images.js` fetches them automatically
(see [`23-images-guide.md`](images-guide.md)). In the Studio, the exercise
form has a **Demonstration sequence** editor that warns while a task still has
fewer than 3 photos.

## 2. The member's view: tick off every task

Opening a programme (Programmes page → card) shows every block as a list of
task cards, each with a **big "I did it" button**:

- ticks are **per day** — tomorrow the list starts fresh;
- a sticky progress bar shows `4 / 11 tasks done today`;
- when the last task is ticked, the session is **logged as a workout
  automatically** (it counts toward the weekly target and earns FitPoints).

## 3. Guidance by age, weight and gender

Every library task can carry **audience guidance** — the same exercise lands
differently on a 50-year-old, a heavier beginner, or a very light one. In the
exercise editor (Studio → Exercises → *Audience guidance*), one line per rule:

```
50+: Step side to side instead of jumping
higher-weight: Hold a chair for balance, halve the reps
lower-weight: Focus on form; add reps before adding weight
women: …
everyone: Keep breathing — don't hold your breath
```

Supported tags: `50+`, `under-30`, `higher-weight`, `lower-weight`, `women`,
`men`, `everyone`. The app computes which tags fit the signed-in member (age
and sex from their profile, weight class from BMI) and shows **only the
matching lines** as a 💡 hint on the task card. Staff and unmatched members
see none of them — no noise.

This is guidance, not a prescription: the wording should always be an
adaptation ("step instead of jump"), never a medical claim — see
[`16-safety-privacy.md`](../spec/16-safety-privacy.md).

## 4. General vs personalized programmes

- A **general programme** (`member_id` empty) is visible to every member.
- A **personalized programme** (`member_id = FM-XXXX`) is a copy made for one
  member — only they see it, marked **"👤 made for you"**, sorted first.

The flow (Studio → programme → **👤 Personalize for a member…**) creates the
copy; the instructor then **removes the tasks that member must not do** —
back pain, a knee issue — and tweaks the rest. The general programme is never
modified. See [`21-studio-guide.md`](studio-guide.md).

## 5. Where this lives in the data

| Piece | File / storage |
|---|---|
| Programme headline (incl. `member_id`, photos) | `data/programmes.csv` |
| Blocks and their task lines | `data/programme_blocks.csv` (`items` = tasks separated by `\|`) |
| The task library (incl. `adapt` guidance, photos) | `data/exercises.csv` |
| A member's daily ticks | browser storage (`logs.programmeTicks`), per date per programme |
| Browser edits awaiting a CSV commit | localStorage overlay — see [`21-studio-guide.md §1`](studio-guide.md) |

# Where images live — the FitMove picture guide

Every photo the app shows comes from one folder tree:

```
assets/images/
├── recipes/      r1.jpg … r26.jpg     one photo per recipe   (matches the id in data/recipes.csv)
├── exercises/    squat_gob.jpg …      one photo per exercise (matches the id in data/exercises.csv)
├── programmes/   w1.jpg … w8.jpg      one photo per workout programme (data/programmes.csv)
├── venues/       g1.jpg … g6.jpg      gym / studio photos    (data/venues.csv)
├── pages/        today.jpg …          the wide banners at the top of pages
└── CREDITS.md    where each photo came from and its licence
```

**The rule in one line:** a CSV row's `image` column holds the path to its photo,
and that path starts with `assets/images/…`.

```csv
id,name,...,image
r27,Chicken & Rice Bowl,...,assets/images/recipes/r27.jpg
```

No `image` value (or a missing file) is fine — the card falls back to the emoji
and still looks deliberate.

---

## Men / women photo variants (programmes & exercises)

A programme or exercise can carry up to **three** photos:

| Column | Who sees it | File name convention |
|---|---|---|
| `image` | everyone — **the default, and the only required one** | `w1.jpg` |
| `image_m` | members whose profile says male *(optional)* | `w1_m.jpg` |
| `image_f` | members whose profile says female *(optional)* | `w1_f.jpg` |

How it behaves:

- A member sees the variant matching their profile **if it exists**; otherwise
  they see the default. Anyone with no stated profile — and every portal
  screen — sees the default.
- **No separate folders.** All three files sit in the same folder
  (`assets/images/programmes/`), distinguished only by the `_m` / `_f` suffix.
  Per-audience folders were considered and rejected: three folder trees to keep
  in sync is exactly the uploading nightmare you'd expect.
- **Variants are optional, per item.** One default photo is always enough.
  Add `_m`/`_f` only for the handful of items where audience-specific imagery
  genuinely helps. Recipes and foods deliberately have a single photo — a plate
  of osh looks the same for everyone.

In the Studio form (Instructor / Admin → ✨ Studio), a programme or exercise
shows three photo slots labelled *everyone / men / women* — fill only the first
one unless you want variants.

---

## Adding a photo the permanent way (recommended)

1. Save the photo as a **.jpg**, landscape, around **800×600 px** (bigger is fine,
   it just loads slower). Keep it under ~300 KB if you can.
2. Name it after the row's `id`: a new recipe `r27` → `r27.jpg`.
3. Put it in the matching folder, e.g. `assets/images/recipes/r27.jpg`.
4. Type that same path into the `image` column of the CSV — or into the **Photo →
   path** field of the Studio form (Instructor / Admin portal → ✨ Studio).
5. Refresh the browser. Done.

If the photo is not yours, add a line to `docs/guides/image-credits.md` saying where
it came from.

## Uploading a photo from the Studio (quick way)

The **📤 Upload photo** button in a Studio form (Instructor or Admin portal →
✨ Studio → New/Edit) takes any image from your computer:

- it is resized to max 900 px wide and stored **inside this browser**
  (localStorage), together with the rest of your local edits;
- it appears immediately everywhere the record is shown;
- **it does not create a file in `assets/images/`** — so it exists only on this
  computer, in this browser, and it is lost if the browser's site data is cleared.

Use uploads for quick drafts and demos. For anything permanent, save the file
into `assets/images/…` and use the path instead. (Browser storage is also small
— roughly 5 MB total — so a handful of uploads is fine, dozens are not.)

## What "Download CSV" does with images

The Studio's **📥 Download CSV** button writes the `image` column exactly as the
record has it:

- a **path** (`assets/images/recipes/r27.jpg`) exports cleanly — commit the CSV
  and the photo file together and the change is live for everyone;
- an **uploaded photo** exports as a very long `data:image/jpeg;base64,…` string.
  It works, but it bloats the CSV badly — replace it with a real file + path
  before committing.

## Where the page banners come from

The wide pictures at the top of Recipes, Programmes, Login etc. are ordinary
`<img>` tags in `index.html`, `login.html` and `signup.html`, pointing at
`assets/images/pages/`. Swap the file to change the banner.

## Demonstration sequences — at least 3 photos per exercise task

Every exercise (task) should carry a **3-photo demonstration sequence** so its
detail page can play through the movement phases:

```
assets/images/exercises/pushup.jpg      ← photo 1 (also the card image)
assets/images/exercises/pushup_2.jpg    ← photo 2
assets/images/exercises/pushup_3.jpg    ← photo 3
```

The `photos` column in `data/exercises.csv` lists them, `|`-separated. Same
folder, `_2` / `_3` suffix — the same pattern as the `_m` / `_f` gender
variants above, so there is still only **one folder per content type**.
`scripts/get-images.js` fetches sequence photos automatically (it clones each
exercise's search into `_2` and `_3` jobs and never picks the same photo
twice). You can also manage the sequence by hand in the Studio's exercise form.

## Your generated FitMove model — where to save each image

The app is wired for the AI-generated holo-style set (the consistent model in
dark sportswear on the neon-circle floor). **Save the files under these exact
names and the app picks them up automatically — no code changes.**

### 1. The body model → `assets/images/models/`

| Save as | Which image | Used by |
|---|---|---|
| `model_front.jpg` | standing, facing the camera | **Muscle explorer** (Train → Exercise library) — the clickable region overlay draws on top of it |
| `model_back.jpg` | standing, back to the camera | Muscle explorer, back figure |
| `model_side.jpg` | standing, side profile | reserved — side comparisons |
| `model_hero.jpg` | the ¾ hero pose | reserved — page banners |

Portrait **2:3** (e.g. 1024×1536), JPG. Until the files exist, the explorer
shows its abstract holo figure — drop the images in and refresh.

### 2. Exercise demonstrations → `assets/images/exercises/`

One file per phase — if your generation is a multi-panel strip or grid, crop
each panel into its own file first. The `_mistake` photo is optional: add it to
the sequence in the Studio and the player shows it as a red **✗ Mistake** phase.

| Task (exercise) | Start | Movement | Finish | Mistake (optional) |
|---|---|---|---|---|
| Goblet squat | `squat_gob.jpg` | `squat_gob_2.jpg` | `squat_gob_3.jpg` | `squat_gob_mistake.jpg` |
| Push-up | `pushup.jpg` | `pushup_2.jpg` | `pushup_3.jpg` | `pushup_mistake.jpg` |
| Seated row | `row_seat.jpg` | `row_seat_2.jpg` | `row_seat_3.jpg` | `row_seat_mistake.jpg` |
| Lat pulldown | `latpull.jpg` | `latpull_2.jpg` | `latpull_3.jpg` | `latpull_mistake.jpg` |
| Bench press | `bench.jpg` | `bench_2.jpg` | `bench_3.jpg` | `bench_mistake.jpg` |
| Romanian deadlift | `dl_rom.jpg` | `dl_rom_2.jpg` | `dl_rom_3.jpg` | `dl_rom_mistake.jpg` |
| Reverse lunge | `lunge.jpg` | `lunge_2.jpg` | `lunge_3.jpg` | `lunge_mistake.jpg` |
| Plank | `plank.jpg` | `plank_2.jpg` | `plank_3.jpg` | `plank_mistake.jpg` |
| Shoulder press | `press_sh.jpg` | `press_sh_2.jpg` | `press_sh_3.jpg` | `press_sh_mistake.jpg` |
| Glute bridge / hip thrust | `hipthrust.jpg` | `hipthrust_2.jpg` | `hipthrust_3.jpg` | `hipthrust_mistake.jpg` |
| Single-arm dumbbell row | `row_db.jpg` | `row_db_2.jpg` | `row_db_3.jpg` | `row_db_mistake.jpg` |
| Brisk walk | `walk.jpg` | `walk_2.jpg` | `walk_3.jpg` | — |
| Jumping jacks | `jj.jpg` | `jj_2.jpg` | `jj_3.jpg` | `jj_mistake.jpg` |
| Mountain climbers | `mtn.jpg` | `mtn_2.jpg` | `mtn_3.jpg` | `mtn_mistake.jpg` |

Overwriting a file replaces the current stock photo instantly (the first file
is also the card image everywhere). After replacing photos:

1. If you added `_mistake` files: open Studio → Exercises → the task →
   **Demonstration sequence → ＋ Add path** with the new file name → Save,
   then **📥 Download exercises.csv** into `data/`.
2. Update [`image-credits.md`](image-credits.md) — remove the replaced stock
   rows (generated images need no attribution, but stale credits mislead).

Add `_m` / `_f` versions (e.g. `pushup_m.jpg`, `pushup_f.jpg`) for the
men/women card variants described above — same folder, same rules.

## Fetching fresh photos automatically

`scripts/get-images.js` can re-download the whole photo set from free stock
sources (see the header of that file for usage). It fills the folders above
using the exact naming scheme described here.

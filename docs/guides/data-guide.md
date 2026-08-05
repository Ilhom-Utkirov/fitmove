# The FitMove database — start here

**This folder is the database.** Every recipe, exercise, workout programme, food and
user account the app shows comes from a file in this folder.

There is no server to install and no SQL to learn. Each file is a **CSV** — a plain
table you can open in Excel, Google Sheets, or even Notepad.

> **Change a file here → refresh the browser → the app shows the change.**
> That is the whole idea. No deploy, no code, no developer needed.

---

## 1. What is a CSV, in one minute

CSV means **C**omma **S**eparated **V**alues. It is a table saved as text.

```
id,name,kcal
r1,Overnight Protein Oats,340
r2,Veggie Egg-White Scramble,250
```

That is a table with 3 columns and 2 rows:

| id | name | kcal |
|---|---|---|
| r1 | Overnight Protein Oats | 340 |
| r2 | Veggie Egg-White Scramble | 250 |

- The **first line is the header**. It names the columns. Never change or reorder it.
- **Every line after that is one record** — one recipe, one exercise, one user.
- A comma moves you to the next column.

If you find that hard to read as text, **don't read it as text**. Double-click the file
and edit it in Excel or Google Sheets like a normal spreadsheet. That is what it is for.

---

## 2. The five rules

Break one of these and a row will look wrong in the app. Nothing will explode — a bad
row is skipped — but it is worth knowing them.

**Rule 1 — The header row never changes.**
Add rows freely. Do not rename, reorder or delete columns. The code looks columns up
by name.

**Rule 2 — `id` must be unique and must never change.**
The `id` is how everything else points at this row. `r7` is the Turkey Wrap forever.
If you change an id, the image and any link to it break. To retire a recipe, delete
the row instead.

**Rule 3 — A list goes in one cell, separated by `|` (the pipe character).**
This is how we fit "6 ingredients" into a single cell:

```
50g rolled oats | 200ml milk | 1 scoop protein | 1 tsp honey
```

Spaces around the `|` are optional — `a|b` and `a | b` both work.

**Rule 4 — If your text contains a comma, wrap the whole cell in double quotes.**

```
Wrong:   r2,Scramble,Lean, filling and quick,250
Right:   r2,Scramble,"Lean, filling and quick",250
```

Excel and Google Sheets do this for you automatically. You only need to think about
it if you are editing in Notepad. (If your text contains a double quote, type it
twice: `she said ""hello""`.)

**Rule 5 — Save as CSV UTF-8.**
UTF-8 is what keeps `Lag'mon`, `ko'k choy` and emoji readable. In Excel:
*Save As → CSV UTF-8 (Comma delimited)*. Google Sheets always exports UTF-8.

---

## 3. The tables

### Content — the team edits these by hand

| File | One row = | Rows |
|---|---|---|
| [`recipes.csv`](../../data/recipes.csv) | one healthy recipe | 26 |
| [`exercises.csv`](../../data/exercises.csv) | one exercise, with coaching notes | 14 |
| [`programmes.csv`](../../data/programmes.csv) | one workout programme | 8 |
| [`programme_blocks.csv`](../../data/programme_blocks.csv) | one section inside a programme | 19 |
| [`foods.csv`](../../data/foods.csv) | one food, for calorie logging | 60 |
| [`venues.csv`](../../data/venues.csv) | one gym or studio | 6 |
| [`tracks.csv`](../../data/tracks.csv) | one education topic | 5 |
| [`lessons.csv`](../../data/lessons.csv) | one 3-minute lesson | 12 |
| [`challenges.csv`](../../data/challenges.csv) | one community challenge | 6 |

### Accounts

| File | One row = |
|---|---|
| [`users.csv`](../../data/users.csv) | one person who can log in |

---

## 4. Column reference

Only the columns that need explaining are listed. `id`, `name` and `emoji` mean what
they look like.

### `recipes.csv`

| Column | Meaning | Example |
|---|---|---|
| `cat` | Category. Must be one of: `Breakfast` `Lunch` `Dinner` `Snack` `Smoothie` | `Lunch` |
| `image` | Path to the photo, from the project root | `assets/images/recipes/r5.jpg` |
| `kcal` | Calories for the whole recipe | `480` |
| `protein` `carbs` `fat` | Grams | `42` |
| `minutes` | Time to cook | `25` |
| `desc` | One sentence shown on the card | |
| `ingredients` | **List** — separate with `\|` | `150g chicken \| 60g quinoa` |
| `steps` | **List** — the method, in order | `Cook quinoa. \| Grill chicken.` |
| `tags` | **List** — lower-case, no `#` | `high-protein \| quick` |

### `exercises.csv`

| Column | Meaning |
|---|---|
| `muscles` | **List** of muscles worked — `Quads \| Glutes \| Core` |
| `equip` | What you need. `None` if bodyweight |
| `level` | `Beginner` `Intermediate` `Advanced` |
| `how` | **List** — the steps to perform it |
| `mistakes` | **List** — what beginners get wrong |
| `easier` / `harder` | The regression and the progression |
| `home` | The no-gym version |
| `avoid` | When **not** to do it. Use `—` if there is nothing. This one matters — it is a safety field |

### `programmes.csv` + `programme_blocks.csv`

These are **two tables that belong together**. This is your first taste of a real
database idea: rather than cramming a programme's whole structure into one cell, the
sections live in their own table and point back with `programme_id`.

`programmes.csv` — the headline info:

| Column | Meaning |
|---|---|
| `image_m` / `image_f` | Optional men/women photo variants shown to matching members; falls back to `image`. Same folder, `_m`/`_f` suffix — see [`../docs/guides/images-guide.md`](../guides/images-guide.md) |
| `level` | `Beginner` `Intermediate` `Advanced` `All levels` |
| `place` | `Home` `Gym` `Outdoor` |
| `days` | Sessions per week |
| `weeks` | How long the plan runs |
| `goal` | One short phrase — `Build muscle` |
| `tips` | **List** of coach tips |

`programme_blocks.csv` — the sections inside each programme:

| Column | Meaning |
|---|---|
| `programme_id` | **Must match an `id` in `programmes.csv`** |
| `block_order` | `1`, `2`, `3`… the order they appear |
| `title` | Section heading — `Warm-up (5 min)` |
| `items` | **List** of the exercises in that section |

So programme `w1` has three rows in `programme_blocks.csv` — warm-up, main circuit,
cool-down. To add a fourth section, add a row with `programme_id = w1` and
`block_order = 4`.

### `foods.csv`

Used by the food logger, so the numbers are **per 100 g**, not per portion.

| Column | Meaning |
|---|---|
| `alt` | Other spellings people search for — `plov, палов, плов` |
| `cat` | `uz` for Uzbek dishes, `intl` otherwise |
| `kcal` `protein` `carbs` `fat` `fibre` | **Per 100 g** |
| `portions` | Named portions: `name:grams`, add `:d` for the default one |
| `variants` | Calorie multipliers: `name:multiplier` |

```
portions   Small serving:250 | Standard serving:350:d | Large serving:450
variants   Homemade:1 | Restaurant:1.2
```

Read that as: a standard plate of osh is 350 g and is the default choice; restaurant
osh has 20% more calories than homemade because of the oil.

### `users.csv`

| Column | Meaning |
|---|---|
| `user_id` | Unique. Also used when hashing the password — see below |
| `email` | What they type to log in. Lower-case |
| `password_hash` | The **hash**, never the password. See section 6 |
| `role` | `member` `instructor` `admin` `ops`. Decides which screens they see |
| `member_id` | Links a member to their training data. Leave empty for staff |
| `status` | `active` or `disabled`. `disabled` blocks the login |

---

## 5. How to add a recipe — a full walkthrough

**Step 1.** Open `recipes.csv` in Excel or Google Sheets.

**Step 2.** Go to the first empty row and fill it in:

| Column | What you type |
|---|---|
| id | `r27` (the next free number — must not already exist) |
| name | `Chicken & Rice Bowl` |
| cat | `Lunch` |
| emoji | `🍗` |
| image | `assets/images/recipes/r27.jpg` |
| kcal | `520` |
| protein | `45` |
| carbs | `55` |
| fat | `10` |
| minutes | `20` |
| desc | `Simple, high protein, and it reheats well.` |
| ingredients | `150g chicken breast \| 70g rice \| Broccoli \| Soy sauce` |
| steps | `Cook the rice. \| Grill the chicken. \| Steam the broccoli. \| Combine.` |
| tags | `high-protein \| meal-prep` |

**Step 3.** Save as **CSV UTF-8**.

**Step 4.** Add the picture. Put a `.jpg` at `assets/images/recipes/r27.jpg` —
the exact path you typed in the `image` column. Landscape photos around
800×600 look best. If you skip this the card still works; it falls back to the emoji.
The full picture guide (folders, naming, uploads from the Studio) is in
[`../docs/guides/images-guide.md`](../guides/images-guide.md).

> **Prefer clicking to typing?** The Instructor and Admin portals have a
> **✨ Studio** tab with forms for recipes, foods, programmes and exercises —
> including photo upload. Edits apply instantly in that browser, and the
> Studio's **Download CSV** button produces this file's format so you can
> commit the change permanently.

**Step 5.** Refresh the browser. Your recipe is on the Recipes page.

Nothing else to do. No code change, no restart, no deploy.

---

## 6. How passwords work here

We never store the password. We store a **hash** — a one-way scramble. Hashing the
same password always gives the same result, but you cannot go backwards from the hash
to the password.

When somebody logs in, the app hashes what they typed and compares it to the stored
hash. If the two match, the password was right.

To add an account by hand, generate the hash first:

```bash
node data/make-password.js u_sardor mySecret123
```

It prints a long hex string. Paste that into `password_hash`, put `u_sardor` in
`user_id`, and add the rest of the columns. The user can now log in.

> **Be honest about what this is.** This is prototype-grade authentication, good
> enough for a demo and for coursework. It is **not** production security: the
> hash is plain SHA-256 rather than bcrypt or argon2, anyone who can read this
> repository can read `users.csv`, and the check happens in the browser.
> Before real members use this, move accounts to the backend with a proper
> password hash and real sessions. See [`../docs/spec/16-safety-privacy.md`](../spec/16-safety-privacy.md).
>
> Never put a real person's real password in this file.

---

## 7. Using a Google Sheet instead

Same tables, same columns — just hosted by Google so your team can edit together.

**Option A — read-only, no backend, 2 minutes.** Good for content.

1. Create a Google Sheet. Make one tab per file, named exactly: `recipes`,
   `exercises`, `programmes`, `programme_blocks`, `foods`, `venues`, `tracks`,
   `lessons`, `challenges`.
2. Open each CSV and paste it into the matching tab, header row included.
3. **File → Share → Publish to the web**, publish the **Entire document**.
4. Copy the sheet id out of the address bar — it is the long code between
   `/d/` and `/edit`.
5. In the browser on the FitMove site, open the console (F12) and run:

   ```js
   localStorage.setItem('fitmove_sheet_id', 'PASTE_THE_ID_HERE')
   location.reload()
   ```

The app now reads every table from your Sheet. Edit a cell in Google Sheets, refresh
the page, and the change is live. Remove it again with
`localStorage.removeItem('fitmove_sheet_id')`.

**Option B — read and write, through the Python backend.** Needed if you want the
app to *save* member data (weights, food logs, workouts) back into the Sheet. That
needs a Google service account so the server is allowed to write. Full instructions
in [`../docs/spec/20-backend-and-hosting.md`](../spec/20-backend-and-hosting.md).

---

## 8. How the app actually reads this

```
data/*.csv                                    <- you edit these
     |
     v
assets/js/core/db.js   fetch + parse CSV      <- ~120 lines, no libraries
     |
     v
RECIPES, EXERCISES, PROGRAMMES, FOODS ...     <- the arrays the screens draw from
```

Two things worth knowing:

**It fails softly.** Every JS file in `assets/js/data/` still contains a built-in copy
of the content. If a CSV is missing, malformed, or you opened `index.html` straight
off disk with `file://` (where the browser blocks reading local files), the app uses
those built-ins and carries on. You get a working app, not a blank screen.

**Where it looks, in order.** First a Google Sheet if `fitmove_sheet_id` is set, then
the CSV files in this folder, then the built-in defaults.

To see which source won, open the console: `Db.status()`.

---

## 9. When to stop using CSV

Be clear-eyed: a spreadsheet is a genuinely good database for **content** — a
nutritionist fixing a portion size should not need a developer — and a bad one for
**member data at scale**.

Move to a real database (Postgres, Cloudflare D1, Supabase) when any of these is true:

- more than ~100 active members, or member data changing many times a minute
- you need two people writing at once without overwriting each other
- you need row-level permissions — "this coach sees only *their* clients"
- you need an audit log of who read someone's body data

The code is ready for that move: `backend/app/stores/` is the seam. A new store is one
file implementing four methods, and nothing else changes. The column names in these
CSVs are already the column names a SQL table would use, so the migration is a copy
rather than a redesign.

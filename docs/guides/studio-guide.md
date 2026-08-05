# The Studio — creating and managing everything

The **✨ Studio** is where instructors and admins manage the platform's content
without touching a file. It lives inside both portals:

- **Instructor portal → ✨ Studio** — member tasks, programmes, recipes, foods, exercises
- **Admin portal → ✨ Studio** — all of the above **plus the Team tab** (accounts)

Everything in the Studio follows one interaction rule: **click a row to open and
edit it.** The only button on a row is 🗑️ delete.

---

## 1. How saving works (read this once)

The CSV files in [`data/`](../guides/data-guide.md) are the seed database. Every change
you make in the Studio is stored **in the browser** (localStorage), applied on
top of the CSVs instantly, and survives reloads — but it exists only on that
computer, in that browser.

To make a change permanent for everyone:

1. Click **📥 Download <table>.csv** in the Studio.
2. Save the downloaded file into the `data/` folder, replacing the old one
   (for programmes, save **both** `programmes.csv` and `programme_blocks.csv` —
   the button downloads both).
3. Commit.

The downloaded CSV is the merge of the seed data and your browser edits, in the
exact format `data/` expects.

## 2. Content: programmes, recipes, foods, exercises

- **＋ New …** creates a record; the id (`w9`, `r27`, a slug) is generated for you.
- **Click a row** to open the editor with everything loaded.
- **🗑️** deletes (with a confirmation). Deleting a row that also exists in the
  CSV hides it on this browser; download + commit the CSV to delete it for real.
- A **`local edit`** badge means the row differs from the CSV on this browser.

### Photos

Every photo field takes either a **path** (`assets/images/recipes/r27.jpg` — the
permanent way) or an **📤 Upload** (quick, stored in the browser only, resized to
900 px). Programmes and exercises have **three** photo slots — everyone / men /
women; only the first is needed. Exercises additionally have a
**Demonstration sequence** editor: at least 3 photos (start → movement →
finish) that the exercise page loops through with a phase scrubber. Full
picture guide: [`23-images-guide.md`](images-guide.md).

### Recipe ingredients and method

In the recipe form, **every ingredient and every cooking step is its own row**
— add, edit and remove them one by one, exactly like programme tasks. On the
member's side the recipe opens with a tickable 🛒 shopping checklist and a
👨‍🍳 step-by-step cook mode with progress.

### The programme task editor

A programme is **blocks of tasks** — see
[`22-programme-tasks.md`](programme-tasks.md) for the model. In the editor,
each block is a box:

- the block title on top (`Warm-up (5 min)`, `The 6 moves`);
- one row per **task** — a `library` badge means it is linked to an exercise
  from the library (photo, coaching notes and audience guidance come along);
  a `text` badge means free text ("40 seconds work / 20 seconds rest");
- **＋ Add a task from the library…** inserts a library task (edit the reps text
  freely after it); **＋ Text line** adds a free-text task; **✕** removes a task;
  **🗑️** removes the whole block.

### Personalizing a programme for one member

Open a general programme → **👤 Personalize for a member…** → pick the member.
This creates a **copy** named "… · MemberName" that only that member can see.
Then just **remove the tasks they must not do** (back pain, knees…) and adjust
the rest — the general programme is untouched. Personal copies show
`👤 for FM-XXXX` in the list and "made for you" on the member's screen.

## 3. Member tasks

**Studio → 📋 Member tasks** assigns a to-do to one member (or all): a title,
a type (workout / nutrition / habit / other), an optional attached programme or
recipe, a due date and a note. The member sees it in the **"From your coach"**
card on their Today screen with a tick button; the list shows you how many
members have completed each task.

## 4. Team (admin only)

**Studio → 👥 Team** lists every account — seeded (`users.csv`) and browser-created.

- **＋ Add instructor / staff** — name, email, role, password → they can sign in
  immediately at `login.html`.
- **Click a row** to change details, role, status, or set a new password.
- **🗑️ / 🔒** — browser-created accounts can be deleted; seeded accounts can only
  be **disabled** (the row lives in `users.csv` — download it and commit to
  remove the row for real).
- **📥 Download users.csv** exports the merged account list.

Passwords are stored as SHA-256 hashes only — prototype-grade authentication,
see [`docs/guides/data-guide.md §6`](../guides/data-guide.md) and [`16-safety-privacy.md`](../spec/16-safety-privacy.md).

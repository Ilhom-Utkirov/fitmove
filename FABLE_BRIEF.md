# Build brief for Fable — "FitMove"

**How to use this:** copy everything below the line into Fable (Claude Fable 5) in one message.
It explains the whole project and pins down a modern design so the result is contemporary,
animated, and premium — not a plain/dated site. Run it at high effort.

---

You are a senior product designer and front-end engineer. Build **FitMove** — a complete,
production-quality, **visually stunning modern web app** for a youth fitness movement. The
current version looks dated; I want something that feels like it was made in 2025 by a top
design studio. Design quality is the #1 priority.

## The product
FitMove is a youth fitness movement fighting rising obesity among young people. It's the digital
layer for a chain of fitness clubs — it keeps young members active *between* gym visits with
daily habits, community, and an AI coach. This build is the proof-of-concept I'll show an investor,
so it must look impressive and feel alive.

## Design direction (make it MODERN — this is the most important part)
Aim for the aesthetic of **Linear, Vercel, Framer, Stripe, 21st.dev, and Superlist**:
- **Dark, high-contrast, minimal** theme. Near-black background (#08090b-ish). Lots of negative space.
- **Animated gradient mesh / aurora blobs** softly moving in the hero background.
- **Glassmorphism**: frosted translucent cards with thin 1px borders (white at ~8% opacity) and soft glows.
- **Bento-grid** feature section (mixed-size cards, some spanning 2 columns/rows).
- **Bold oversized display typography** with tight letter-spacing. Use a modern variable font
  (Inter, Geist, or Satoshi via CDN). Gradient-filled headline text.
- **Motion everywhere, tastefully**: scroll-reveal fade/slide-in on sections, hover micro-interactions
  (cards lift + glow), animated number count-ups for stats, a subtle marquee, smooth page/section
  transitions, a magnetic or glowing primary button. Respect `prefers-reduced-motion`.
- **Vivid but refined accent**: an electric lime/green (fitness energy) used sparingly, plus a
  secondary teal and a sky-blue for gradients. Consistent rounded corners (14–22px).
- Sticky translucent blurred navbar. Polished forms, toasts, modals. Fully responsive (mobile-first),
  and accessible (focus states, semantic HTML, aria labels, good contrast).
- Include small delightful details: noise/grain overlay, subtle grid lines that fade out, soft
  drop shadows, a light/dark aware favicon, and a great empty-state for the chat.

## Sections / features to build
1. **Landing (Home)** — animated hero ("Move young. Live strong."), a one-line social-proof row,
   a bento **"Why FitMove works"** grid (6 features: Eat smart, Train right, AI coach, Daily reminders,
   Know your numbers, A movement), a stats band with count-up numbers, an **FAQ accordion**, and a
   final CTA band. Smooth scroll.
2. **Recipes** — a filterable gallery (Breakfast / Lunch / Dinner / Snack / Smoothie). Generate
   **28 healthy recipes**, each with emoji, name, calories, protein/carbs/fat, prep time, ingredients,
   step-by-step method, and tags. Clicking a card opens a polished modal with the full recipe.
3. **Workouts** — filterable by level (Beginner/Intermediate/Advanced) and place (Home/Gym/Outdoor).
   Generate **8+ programs** from total-beginner to advanced (full-body, HIIT fat-loss, push/pull/legs,
   bodyweight, couch-to-5k, core & mobility, upper/lower). Each opens a modal with the weekly plan,
   exercises (sets × reps), duration, goal, and coach tips.
4. **AI Coach ("Coach Vita")** — a real chat UI with typing indicator, quick-question chips, and
   message bubbles. It must work in two modes:
   - **Offline demo brain** (default, zero setup): a smart rule-based coach that answers common
     questions about weight loss, muscle gain, nutrition, hydration, workouts, and motivation, and
     can suggest recipes/workouts from the app's own data.
   - **Real AI (auto-detected)**: on page load, probe `GET /api/chat`; if it responds OK, send
     messages to `POST /api/chat` (`{message}` → `{reply}`) and show a "powered by real AI" note.
     If unreachable (e.g. opened as a file), silently use the offline brain.
5. **Reminders (the daily assistant)** — this is core. Let the user:
   - Set **water reminders** on an interval (30/45/60/90/120 min) with Start/Stop, a "glasses today"
     counter toward a goal of 8, and a progress bar. Fire browser **Notifications** + in-app toasts + a soft beep.
   - Set **workout reminders**: pick training days (Mon–Sun) and a time; fire a notification at that time.
   - Ask for Notification permission; persist all settings in `localStorage`; resume on reload.
6. **Tools** — a **BMI calculator** and a **daily-calorie calculator** (Mifflin-St Jeor), each with a
   nicely formatted result card and a short interpretation + protein target.

## Tech (make it modern but easy to deploy on Cloudflare Pages)
**Preferred:** React + Vite + TypeScript + Tailwind CSS + Framer Motion (animations) + lucide-react
(icons). Component-driven, clean file structure. Build output `dist/`.
**Also acceptable if you prefer one file:** a single self-contained `index.html` using Tailwind (CDN),
vanilla JS, and GSAP or the Web Animations API for motion — but it must still feel premium and animated.

Include a **Cloudflare Pages Function** at `functions/api/chat.js` that powers Coach Vita with the
Claude API using a server-side secret `ANTHROPIC_API_KEY` (never exposed to the browser). Use model
`claude-opus-4-8`, `max_tokens: 600`, and a warm, safe, concise fitness-coach system prompt. Add a
`GET /api/chat` health check returning `{status:"ok"}`. The whole app must deploy to Cloudflare Pages
with **no build config for the static one-file option**, or `npm run build` → `dist` for the React option.

## Deliverables
- The full app (all pages/sections above, fully working).
- 28 recipes + 8+ workouts with real content baked in.
- The offline coach brain AND the `functions/api/chat.js` serverless function.
- A short `README.md` (how to run + how to deploy to Cloudflare Pages + how to enable the AI key).
- A `DEPLOY.md` if the React option is used (build command + output dir + env var).

## Acceptance criteria (don't ship until all true)
- It looks genuinely modern: animated hero, bento grid, glass cards, motion on scroll and hover.
- Nothing is a plain, flat, "template" page. Every section has intentional design and rhythm.
- Fully responsive and keyboard-accessible; `prefers-reduced-motion` respected.
- Coach works offline out of the box and upgrades to real AI when `/api/chat` is available.
- Reminders actually fire notifications and persist across reloads.
- Deploys to Cloudflare Pages cleanly.

Prioritize taste and polish. Surprise me with the design.

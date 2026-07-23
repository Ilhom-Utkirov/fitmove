# Deploying FitMove to Cloudflare Pages ☁️

FitMove is a static site with an optional serverless AI coach — a perfect fit for
**Cloudflare Pages + Pages Functions**. No build step, no server to manage.

The site works with **zero configuration**. The AI coach turns on automatically
once you add your Claude API key as a secret (step 3).

---

## Option A — Deploy from GitHub (recommended)

1. Push this repo to GitHub (see the main `README.md`).
2. Go to **Cloudflare Dashboard → Workers & Pages → Create → Pages → Connect to Git**.
3. Pick this repository. Use these build settings:
   | Setting | Value |
   |---|---|
   | Framework preset | **None** |
   | Build command | *(leave empty)* |
   | Build output directory | **`/`** (the repo root) |
4. **Add your API key** so the coach uses real AI:
   **Settings → Environment variables → Add variable**
   - Name: `ANTHROPIC_API_KEY`
   - Value: `sk-ant-...` (get one at https://console.anthropic.com)
   - Type: **Secret** ✅
5. **Save and Deploy.** Your movement is live at `https://your-project.pages.dev` 🎉

The `functions/api/chat.js` file is picked up automatically as a serverless function
at `/api/chat` — the frontend detects it and the coach starts answering with real AI.

> No API key? No problem — the site still deploys and runs perfectly; the coach just
> uses its built-in offline brain until you add the key.

---

## Option B — Deploy from your computer (Wrangler CLI)

```bash
npm install -g wrangler
wrangler login
# from the project root:
wrangler pages deploy . --project-name fitmove
# then add the secret:
wrangler pages secret put ANTHROPIC_API_KEY --project-name fitmove
```

---

## Custom domain
In your Pages project: **Custom domains → Set up a domain** and point your
domain (e.g. `fitmove.app`) at it. Cloudflare handles SSL automatically.

---

## What deploys
```
index.html, assets/**       → the website (static)
functions/api/chat.js       → the AI coach (serverless function)
_headers                    → caching & security headers
server/**                   → NOT used by Cloudflare (that's the alternative Node backend)
```

The `server/` folder is only for running the AI coach on a traditional Node host —
Cloudflare uses `functions/` instead. You can keep both; they don't conflict.

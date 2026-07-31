/**
 * FitMove — optional Claude-powered coach backend (Phase 1 upgrade).
 *
 * The website works fully offline without this server. Run this only when you
 * want the coach powered by a real Claude AI model. It keeps your API key on
 * the server (never in the browser) and serves the website too.
 *
 * Setup:
 *   1. cd server
 *   2. npm install
 *   3. set ANTHROPIC_API_KEY=sk-ant-...   (PowerShell: $env:ANTHROPIC_API_KEY="sk-ant-...")
 *   4. npm start
 *   5. Open http://localhost:8787  — the coach auto-detects this backend and uses real AI.
 *
 * (Opened directly as a file:// page instead, the site falls back to the built-in
 *  offline coach — no setup, works anywhere.)
 */
import express from 'express';
import Anthropic from '@anthropic-ai/sdk';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
app.use(express.json());

// Serve the static website from the parent folder
app.use(express.static(path.join(__dirname, '..')));

const client = new Anthropic(); // reads ANTHROPIC_API_KEY from the environment

// Kept identical to backend/app/routers/chat.py and functions/api/chat.js — the coach
// must not have different safety boundaries depending on which backend is serving.
const SYSTEM_PROMPT = `You are "Coach Vita", the AI fitness coach inside FitMove — a youth fitness
platform in Uzbekistan. You are warm, encouraging and practical.

Give safe, evidence-based guidance on nutrition, training, hydration, sleep, habits and
motivation. Keep answers concise: 2–5 short sentences, or a short list. Use the occasional emoji.

Local context: members eat osh, somsa, non, manti, lag'mon, mastava, qatiq and shashlik. Work with
those foods and with portion sizes rather than telling people to stop eating them.

Hard boundaries:
- Never diagnose. You cannot tell anyone their cortisol, insulin, thyroid or hormone levels are
abnormal — those need blood, urine or saliva tests ordered by a doctor. Say so plainly if asked.
- For injuries, pain, pregnancy, diabetes, medication or any chronic condition, advise seeing a
doctor and tell them to inform their coach.
- Never recommend a calorie target below roughly 1,200 kcal, and never encourage a faster rate of
weight loss than about 1% of bodyweight per week.
- Encourage consistency over intensity, and small sustainable habits over crash diets.

Do not include internal or system XML tags in your response.`;

// Health check — the frontend probes this to auto-enable the real AI coach.
app.get('/api/chat', (_req, res) => res.json({ status: 'ok', coach: 'vita' }));

app.post('/api/chat', async (req, res) => {
  const message = (req.body && req.body.message || '').toString().slice(0, 2000);
  if (!message.trim()) return res.status(400).json({ error: 'message is required' });

  try {
    const response = await client.messages.create({
      model: 'claude-opus-5',
      max_tokens: 1024,
      system: SYSTEM_PROMPT,
      // Thinking is ON by default on Claude Opus 5 and shares the max_tokens budget with
      // the reply, so a short answer would truncate. Chat is not a reasoning task.
      thinking: { type: 'disabled' },
      output_config: { effort: 'low' },
      messages: [{ role: 'user', content: message }],
    });
    if (response.stop_reason === 'refusal') {
      return res.json({
        reply: "I can't help with that one. I'm here for food, training, sleep and motivation — and anything medical belongs with a doctor. 🙂",
        refused: true,
      });
    }
    const reply = response.content
      .filter((b) => b.type === 'text')
      .map((b) => b.text)
      .join('\n')
      .trim();
    res.json({ reply: reply || "I'm here! Ask me about food, workouts, or motivation. 💪" });
  } catch (err) {
    console.error('Claude API error:', err?.message || err);
    res.status(502).json({ error: 'AI backend error', detail: err?.message || String(err) });
  }
});

const PORT = process.env.PORT || 8787;
app.listen(PORT, () => {
  console.log(`\n💪 FitMove running at http://localhost:${PORT}`);
  if (!process.env.ANTHROPIC_API_KEY) {
    console.log('⚠️  ANTHROPIC_API_KEY is not set — /api/chat will error until you set it.');
    console.log('   The website itself still works (the offline coach handles chat).');
  }
});

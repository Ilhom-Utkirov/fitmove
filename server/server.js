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

const SYSTEM_PROMPT = `You are "Coach Vita", the friendly AI fitness coach for FitMove — a youth
fitness movement helping young people get fit and fight obesity. You are warm, encouraging, and
practical. Give safe, evidence-based advice on nutrition, workouts, hydration, weight loss,
muscle gain, and motivation. Keep answers concise (2-5 short sentences or a short list),
upbeat, and beginner-friendly. Use the occasional emoji. Never give medical diagnoses — for
injuries, pain, or medical conditions, advise seeing a doctor. Encourage small, sustainable
habits over crash diets.`;

// Health check — the frontend probes this to auto-enable the real AI coach.
app.get('/api/chat', (_req, res) => res.json({ status: 'ok', coach: 'vita' }));

app.post('/api/chat', async (req, res) => {
  const message = (req.body && req.body.message || '').toString().slice(0, 2000);
  if (!message.trim()) return res.status(400).json({ error: 'message is required' });

  try {
    const response = await client.messages.create({
      model: 'claude-opus-4-8',
      max_tokens: 600,
      system: SYSTEM_PROMPT,
      messages: [{ role: 'user', content: message }],
    });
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

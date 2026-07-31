/**
 * Cloudflare Pages Function — POST /api/chat
 *
 * Powers "Coach Vita" with a real Claude AI model, serverlessly.
 * Your API key lives in Cloudflare as a secret (env.ANTHROPIC_API_KEY) and never
 * reaches the browser. No dependencies — talks to the Claude API directly.
 *
 * Setup on Cloudflare Pages:
 *   Settings → Environment variables → add ANTHROPIC_API_KEY (Secret)
 * Get a key at https://console.anthropic.com
 */

// Kept identical to backend/app/routers/chat.py — the coach must not have different
// safety boundaries depending on which backend happens to be serving.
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

// Health check — lets the frontend detect that a real AI backend is available.
export async function onRequestGet() {
  return Response.json({ status: 'ok', coach: 'vita' });
}

export async function onRequestPost({ request, env }) {
  if (!env.ANTHROPIC_API_KEY) {
    return Response.json({ error: 'ANTHROPIC_API_KEY not configured' }, { status: 500 });
  }

  let message = '';
  try {
    const body = await request.json();
    message = (body.message || '').toString().slice(0, 2000);
  } catch {
    return Response.json({ error: 'invalid JSON body' }, { status: 400 });
  }
  if (!message.trim()) return Response.json({ error: 'message is required' }, { status: 400 });

  try {
    const res = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        'x-api-key': env.ANTHROPIC_API_KEY,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model: 'claude-opus-5',
        max_tokens: 1024,
        system: SYSTEM_PROMPT,
        // Thinking is ON by default on Claude Opus 5, and max_tokens caps thinking +
        // reply together — a short coach answer would truncate. A chat reply is not a
        // reasoning task, so: thinking off, effort low. (Disabling thinking is only
        // allowed at effort 'high' or below.)
        thinking: { type: 'disabled' },
        output_config: { effort: 'low' },
        messages: [{ role: 'user', content: message }],
      }),
    });

    const data = await res.json();
    if (!res.ok) {
      return Response.json({ error: 'AI backend error', detail: data?.error?.message || res.statusText }, { status: 502 });
    }
    // A safety classifier can decline with HTTP 200 — check before reading content.
    if (data.stop_reason === 'refusal') {
      return Response.json({
        reply: "I can't help with that one. I'm here for food, training, sleep and motivation — and anything medical belongs with a doctor. 🙂",
        refused: true,
      });
    }
    const reply = (data.content || [])
      .filter((b) => b.type === 'text')
      .map((b) => b.text)
      .join('\n')
      .trim();
    return Response.json({ reply: reply || "I'm here! Ask me about food, workouts, or motivation. 💪" });
  } catch (err) {
    return Response.json({ error: 'AI backend error', detail: String(err) }, { status: 502 });
  }
}

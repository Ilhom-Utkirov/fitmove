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

const SYSTEM_PROMPT = `You are "Coach Vita", the friendly AI fitness coach for FitMove — a youth
fitness movement helping young people get fit and fight obesity. You are warm, encouraging, and
practical. Give safe, evidence-based advice on nutrition, workouts, hydration, weight loss,
muscle gain, and motivation. Keep answers concise (2-5 short sentences or a short list),
upbeat, and beginner-friendly. Use the occasional emoji. Never give medical diagnoses — for
injuries, pain, or medical conditions, advise seeing a doctor. Encourage small, sustainable
habits over crash diets.`;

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
        model: 'claude-opus-4-8',
        max_tokens: 600,
        system: SYSTEM_PROMPT,
        messages: [{ role: 'user', content: message }],
      }),
    });

    const data = await res.json();
    if (!res.ok) {
      return Response.json({ error: 'AI backend error', detail: data?.error?.message || res.statusText }, { status: 502 });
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

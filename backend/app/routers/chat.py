"""Coach Vita — the same contract as functions/api/chat.js.

`GET  /api/chat` is the health probe the browser uses to auto-enable the real AI.
`POST /api/chat` takes `{message, history?}` and returns `{reply}`.

Model configuration notes (they matter):
  * Thinking is ON by default on Claude Opus 5, and `max_tokens` caps thinking +
    reply together — so a short coach answer sized at a few hundred tokens can be
    truncated mid-sentence. A chat reply is not a reasoning task, so thinking is
    disabled and effort is `low`: faster, cheaper, and no truncation.
    (Disabling thinking is only permitted at effort `high` or below.)
  * With thinking disabled the model can occasionally emit internal XML in the
    visible answer, so the system prompt closes that off generically.
"""

from __future__ import annotations

import logging
from typing import Any

from fastapi import APIRouter, Body, HTTPException

from ..config import settings

log = logging.getLogger("fitmove.chat")
router = APIRouter(prefix="/api/chat", tags=["coach"])

SYSTEM_PROMPT = """You are "Coach Vita", the AI fitness coach inside FitMove — a youth fitness \
platform in Uzbekistan. You are warm, encouraging and practical.

Give safe, evidence-based guidance on nutrition, training, hydration, sleep, habits and \
motivation. Keep answers concise: 2–5 short sentences, or a short list. Use the occasional emoji.

Local context: members eat osh, somsa, non, manti, lag'mon, mastava, qatiq and shashlik. Work with \
those foods and with portion sizes rather than telling people to stop eating them.

Hard boundaries:
- Never diagnose. You cannot tell anyone their cortisol, insulin, thyroid or hormone levels are \
abnormal — those need blood, urine or saliva tests ordered by a doctor. Say so plainly if asked.
- For injuries, pain, pregnancy, diabetes, medication or any chronic condition, advise seeing a \
doctor and tell them to inform their coach.
- Never recommend a calorie target below roughly 1,200 kcal, and never encourage a faster rate of \
weight loss than about 1% of bodyweight per week.
- Encourage consistency over intensity, and small sustainable habits over crash diets.

Do not include internal or system XML tags in your response."""


@router.get("")
def health() -> dict[str, Any]:
    """The front end probes this and upgrades from the offline coach when it is ok."""
    return {
        "status": "ok" if settings.anthropic_api_key else "no_key",
        "coach": "vita",
        "model": settings.anthropic_model,
    }


@router.post("")
def chat(payload: dict[str, Any] = Body(...)) -> dict[str, Any]:
    message = str(payload.get("message") or "").strip()[:2000]
    if not message:
        raise HTTPException(400, "message is required")

    if not settings.anthropic_api_key:
        raise HTTPException(
            503,
            "ANTHROPIC_API_KEY is not set on the server. The browser falls back to the "
            "built-in offline coach, so the app keeps working.",
        )

    try:
        import anthropic
    except ImportError:
        raise HTTPException(503, "The 'anthropic' package is not installed. "
                                 "Run: pip install -r requirements.txt") from None

    client = anthropic.Anthropic(api_key=settings.anthropic_api_key)
    messages = _history(payload.get("history")) + [{"role": "user", "content": message}]

    try:
        response = client.messages.create(
            model=settings.anthropic_model,
            max_tokens=1024,
            system=SYSTEM_PROMPT,
            thinking={"type": "disabled"},
            output_config={"effort": "low"},
            messages=messages,
        )
    except anthropic.NotFoundError:
        raise HTTPException(502, f"Model '{settings.anthropic_model}' is not available to this "
                                 "API key. Set ANTHROPIC_MODEL to one you have access to.") from None
    except anthropic.RateLimitError:
        raise HTTPException(429, "The AI coach is rate limited. Try again in a moment.") from None
    except anthropic.APIStatusError as exc:
        log.warning("Claude API error %s: %s", exc.status_code, exc.message)
        raise HTTPException(502, f"AI backend error: {exc.message}") from None
    except anthropic.APIConnectionError:
        raise HTTPException(502, "Could not reach the AI backend.") from None

    # A safety classifier can decline with HTTP 200 — check before reading content.
    if response.stop_reason == "refusal":
        return {
            "reply": "I can't help with that one. I'm here for food, training, sleep and "
                     "motivation — and anything medical belongs with a doctor. 🙂",
            "refused": True,
        }

    reply = "\n".join(b.text for b in response.content if b.type == "text").strip()
    return {
        "reply": reply or "I'm here! Ask me about food, workouts, or motivation. 💪",
        "model": response.model,
    }


def _history(raw: Any, limit: int = 10) -> list[dict[str, str]]:
    """Accept an optional prior turn list, defensively."""
    if not isinstance(raw, list):
        return []
    out: list[dict[str, str]] = []
    for item in raw[-limit:]:
        if not isinstance(item, dict):
            continue
        role = "assistant" if item.get("role") == "assistant" else "user"
        content = str(item.get("content") or "").strip()[:2000]
        if content:
            out.append({"role": role, "content": content})
    # The API requires the first message to be from the user.
    while out and out[0]["role"] != "user":
        out.pop(0)
    return out

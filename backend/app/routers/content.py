"""Reference content — the tabs a non-technical team member edits directly.

This is where a spreadsheet is genuinely the right tool: a nutritionist can add a
local dish, fix a portion size, or correct a lesson's review date without a deploy
and without a CMS. The front end overlays whatever it finds here on top of its
built-in defaults, so an empty tab is not an error.
"""

from __future__ import annotations

from typing import Any

from fastapi import APIRouter, Depends, HTTPException

from ..state import blob, flag, num
from ..stores import CONTENT_TABS, Store
from ..deps import store

router = APIRouter(prefix="/api/content", tags=["content"])


@router.get("")
def index(db: Store = Depends(store)) -> dict[str, Any]:
    """Row counts per content tab — cheap way to see whether the sheet is populated."""
    return {"tabs": {tab: len(db.read(tab)) for tab in CONTENT_TABS}}


@router.get("/{kind}")
def content(kind: str, db: Store = Depends(store)) -> dict[str, Any]:
    if kind not in CONTENT_TABS:
        raise HTTPException(404, f"Unknown content kind '{kind}'. "
                                 f"Expected one of: {', '.join(CONTENT_TABS)}")
    shaped = [SHAPERS[kind](r) for r in db.read(kind)]
    if kind == "programmes":
        _join_blocks(shaped, [_block(r) for r in db.read("programme_blocks")])
    return {"kind": kind, "count": len(shaped), "items": shaped}


def _join_blocks(programmes: list[dict[str, Any]], blocks: list[dict[str, Any]]) -> None:
    """Attach programme_blocks rows to their programme, in block_order."""
    by_id = {p["id"]: p for p in programmes}
    for row in sorted(blocks, key=lambda b: b["block_order"]):
        target = by_id.get(row["programme_id"])
        if target is not None:
            target["blocks"].append({"title": row["title"], "items": row["items"]})


# ---------------------------------------------------------------------------
# Row -> the shape the browser modules already expect (assets/js/data/*.js)
# ---------------------------------------------------------------------------


def _food(r: dict[str, Any]) -> dict[str, Any]:
    return {
        "id": r.get("id", ""), "name": r.get("name", ""), "alt": r.get("alt", ""),
        "emoji": r.get("emoji") or "🍽️", "cat": r.get("cat") or "uz",
        "per100": {
            "kcal": num(r.get("kcal"), 0), "p": num(r.get("protein"), 0),
            "c": num(r.get("carbs"), 0), "f": num(r.get("fat"), 0),
            "fibre": num(r.get("fibre"), 0),
        },
        # "Standard serving:350:d | Large serving:450"  or JSON
        "portions": _portions(r.get("portions")),
        "variants": _variants(r.get("variants")),
    }


def _portions(cell: Any) -> list[dict[str, Any]]:
    parsed = blob(cell, None)
    if isinstance(parsed, list) and parsed:
        return parsed
    out: list[dict[str, Any]] = []
    for part in str(cell or "").split("|"):
        bits = [b.strip() for b in part.split(":") if b.strip()]
        if len(bits) >= 2:
            entry: dict[str, Any] = {"n": bits[0], "g": num(bits[1], 100)}
            if len(bits) > 2 and bits[2].lower().startswith("d"):
                entry["d"] = True
            out.append(entry)
    return out or [{"n": "Standard serving", "g": 100, "d": True}]


def _variants(cell: Any) -> list[dict[str, Any]] | None:
    parsed = blob(cell, None)
    if isinstance(parsed, list) and parsed:
        return parsed
    out: list[dict[str, Any]] = []
    for part in str(cell or "").split("|"):
        bits = [b.strip() for b in part.split(":") if b.strip()]
        if len(bits) >= 2:
            out.append({"n": bits[0], "f": num(bits[1], 1)})
    return out or None


def _list(cell: Any) -> list[str]:
    parsed = blob(cell, None)
    if isinstance(parsed, list):
        return [str(x) for x in parsed]
    return [p.strip() for p in str(cell or "").split("|") if p.strip()]


def _exercise(r: dict[str, Any]) -> dict[str, Any]:
    return {
        "id": r.get("id", ""), "name": r.get("name", ""), "emoji": r.get("emoji") or "🏋️",
        "image": r.get("image", ""),
        "muscles": _list(r.get("muscles")), "equip": r.get("equip") or "None",
        "level": r.get("level") or "Beginner",
        "how": _list(r.get("how")), "mistakes": _list(r.get("mistakes")),
        "easier": r.get("easier", ""), "harder": r.get("harder", ""),
        "home": r.get("home", ""), "avoid": r.get("avoid") or "—",
    }


def _recipe(r: dict[str, Any]) -> dict[str, Any]:
    return {
        "id": r.get("id", ""), "name": r.get("name", ""), "cat": r.get("cat") or "Lunch",
        "emoji": r.get("emoji") or "🍽️", "image": r.get("image", ""),
        "kcal": num(r.get("kcal"), 0), "p": num(r.get("protein"), 0),
        "c": num(r.get("carbs"), 0), "f": num(r.get("fat"), 0),
        "time": num(r.get("minutes"), 10), "desc": r.get("desc", ""),
        "ingredients": _list(r.get("ingredients")), "steps": _list(r.get("steps")),
        "tags": _list(r.get("tags")),
    }


def _programme(r: dict[str, Any]) -> dict[str, Any]:
    return {
        "id": r.get("id", ""), "name": r.get("name", ""), "emoji": r.get("emoji") or "🏋️",
        "image": r.get("image", ""), "level": r.get("level") or "Beginner",
        "place": r.get("place") or "Home", "days": num(r.get("days"), 3),
        "weeks": num(r.get("weeks"), 4), "goal": r.get("goal", ""),
        "equip": r.get("equip") or "None", "desc": r.get("desc", ""),
        "tips": _list(r.get("tips")), "blocks": [],
    }


def _block(r: dict[str, Any]) -> dict[str, Any]:
    return {
        "programme_id": r.get("programme_id", ""),
        "block_order": num(r.get("block_order"), 0),
        "title": r.get("title", ""), "items": _list(r.get("items")),
    }


def _track(r: dict[str, Any]) -> dict[str, Any]:
    return {"id": r.get("id", ""), "title": r.get("title", ""),
            "emoji": r.get("emoji") or "📚", "desc": r.get("desc", "")}


def _lesson(r: dict[str, Any]) -> dict[str, Any]:
    return {
        "id": r.get("id", ""), "track": r.get("track", ""), "title": r.get("title", ""),
        "min": num(r.get("minutes"), 3), "body": r.get("body", ""), "why": r.get("why", ""),
        "myth": r.get("myth", ""), "fact": r.get("fact", ""), "action": r.get("action", ""),
        "habit": r.get("habit", ""), "sources": _list(r.get("sources")),
        # A lesson without a review status must not publish (docs/spec/07-education.md).
        "review": r.get("review", ""), "reviewed": r.get("reviewed", ""),
        "warning": flag(r.get("warning")),
        "quiz": {"q": "", "o": [], "a": 0, "why": ""},
    }


def _venue(r: dict[str, Any]) -> dict[str, Any]:
    return {
        "id": r.get("id", ""), "name": r.get("name", ""), "emoji": r.get("emoji") or "🏋️",
        "image": r.get("image", ""),
        "district": r.get("district", ""), "rating": num(r.get("rating"), 0),
        "reviews": num(r.get("reviews"), 0), "priceFrom": num(r.get("price_from"), 0),
        "verified": flag(r.get("verified")), "sponsored": flag(r.get("sponsored")),
        "trial": r.get("trial", ""), "activities": _list(r.get("activities")),
        "facilities": _list(r.get("facilities")), "audience": ["Mixed"],
        "hours": r.get("hours", ""), "open24": "24" in str(r.get("hours", "")),
        "equipment": _list(r.get("equipment")), "trainers": _list(r.get("trainers")),
        "timetable": [], "packages": [], "busy": [], "cancel": r.get("cancel", ""),
        "x": 50, "y": 50,
    }


def _challenge(r: dict[str, Any]) -> dict[str, Any]:
    return {
        "id": r.get("id", ""), "title": r.get("title", ""), "emoji": r.get("emoji") or "🏆",
        "metric": r.get("metric", ""), "team": flag(r.get("team")),
        "days": num(r.get("days"), 30), "joined": num(r.get("joined"), 0),
        "reward": r.get("reward", ""), "sponsor": r.get("sponsor", ""),
        "rules": r.get("rules", ""), "progress": 0,
    }


SHAPERS = {
    "foods": _food, "exercises": _exercise, "recipes": _recipe,
    "programmes": _programme, "programme_blocks": _block, "tracks": _track,
    "lessons": _lesson, "venues": _venue, "challenges": _challenge,
}

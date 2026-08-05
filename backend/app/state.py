"""Translate between the browser's state object and the flat store rows.

The front end keeps one nested object (`Store.data` in assets/js/core/state.js).
The store keeps flat, human-readable rows — so a coach can open the sheet and read
it, and so a later move to SQL is a copy rather than a re-model.

Everything that crosses this boundary is coerced: cells come back from Sheets as
strings, so `num()` / `flag()` / `blob()` do the work rather than trusting the input.
"""

from __future__ import annotations

import json
from datetime import date as _date
from typing import Any

from .stores import LOG_TABS, Store

# ---------------------------------------------------------------------------
# coercion helpers
# ---------------------------------------------------------------------------


def num(value: Any, default: float | None = None) -> Any:
    if value is None or value == "":
        return default
    try:
        f = float(value)
    except (TypeError, ValueError):
        return default
    return int(f) if f.is_integer() else f


def flag(value: Any) -> bool:
    if isinstance(value, bool):
        return value
    return str(value).strip().lower() in {"true", "yes", "1", "y"}


def blob(value: Any, default: Any) -> Any:
    """Parse a JSON cell, tolerating hand-editing in the spreadsheet."""
    if value in (None, ""):
        return default
    if isinstance(value, (list, dict)):
        return value
    try:
        return json.loads(value)
    except (TypeError, ValueError):
        return default


def today() -> str:
    return _date.today().isoformat()


# ---------------------------------------------------------------------------
# browser state  ->  rows
# ---------------------------------------------------------------------------


def member_row(member_id: str, state: dict[str, Any]) -> dict[str, Any]:
    p = state.get("profile") or {}
    plan = state.get("plan") or {}
    mem = state.get("membership") or {}
    logs = state.get("logs") or {}
    return {
        "member_id": member_id,
        "name": p.get("name", ""),
        "age": num(p.get("age")),
        "sex": p.get("sex", ""),
        "height_cm": num(p.get("height")),
        "start_weight_kg": num(p.get("startWeight")),
        "waist_cm": num(p.get("waist")),
        "activity": num(p.get("activity")),
        "goal": p.get("goal", ""),
        "experience": p.get("experience", ""),
        "district": p.get("district", ""),
        "language": p.get("language", "en"),
        "coach_id": plan.get("coachId", ""),
        "created_at": p.get("createdAt", ""),
        "plan_start": plan.get("startDate", ""),
        "target_weight_kg": num(plan.get("targetWeight")),
        "pace_kg_week": num(plan.get("pace")),
        "programme_id": plan.get("programmeId", ""),
        "training_days": plan.get("trainingDays") or [],
        "override_kcal": num(plan.get("overrideKcal")),
        "membership_plan": mem.get("plan", "free"),
        "membership_renews": mem.get("renews") or "",
        "points": num(state.get("points"), 0),
        "consents": state.get("consents") or {},
        "lessons_done": logs.get("lessons") or [],
        "favourites": state.get("favourites") or [],
        "challenges": state.get("challenges") or [],
        "updated_at": today(),
    }


def log_rows(member_id: str, state: dict[str, Any]) -> dict[str, list[dict[str, Any]]]:
    """One list of rows per member-scoped tab."""
    logs = state.get("logs") or {}
    out: dict[str, list[dict[str, Any]]] = {tab: [] for tab in LOG_TABS}

    for w in logs.get("weights") or []:
        out["weights"].append(
            {"member_id": member_id, "date": w.get("date", ""),
             "kg": num(w.get("kg")), "source": w.get("source", "")}
        )

    for m in logs.get("measures") or []:
        out["measures"].append(
            {"member_id": member_id, "date": m.get("date", ""),
             **{k: num(m.get(k)) for k in ("waist", "chest", "hip", "thigh", "arm")}}
        )

    for date, entries in (logs.get("food") or {}).items():
        for e in entries or []:
            out["food_log"].append({
                "member_id": member_id, "date": date, "meal": e.get("meal", ""),
                "food_id": e.get("foodId", ""), "name": e.get("name", ""),
                "portion": e.get("portion", ""), "grams": num(e.get("grams"), 0),
                "kcal": num(e.get("kcal"), 0), "p": num(e.get("p"), 0),
                "c": num(e.get("c"), 0), "f": num(e.get("f"), 0),
                "fibre": num(e.get("fibre"), 0), "method": e.get("method", "search"),
                "logged_at": e.get("loggedAt", ""),
            })

    for w in logs.get("workouts") or []:
        out["workouts"].append({
            "member_id": member_id, "date": w.get("date", ""),
            "programme_id": w.get("programmeId", ""), "title": w.get("title", ""),
            "duration_min": num(w.get("duration"), 0), "rpe": num(w.get("rpe")),
            "pain": bool(w.get("pain")), "note": w.get("note", ""),
            "exercises": w.get("exercises") or [],
        })

    for date, h in (logs.get("habits") or {}).items():
        out["habits"].append({
            "member_id": member_id, "date": date,
            "water": num((h or {}).get("water"), 0), "steps": num((h or {}).get("steps"), 0),
            "sleep": num((h or {}).get("sleep"), 0), "mood": num((h or {}).get("mood"), 0),
            "stress": num((h or {}).get("stress"), 0), "stretch": bool((h or {}).get("stretch")),
        })

    for c in logs.get("checkins") or []:
        out["checkins"].append({
            "member_id": member_id, "date": c.get("date", ""),
            **{k: num(c.get(k)) for k in ("hunger", "energy", "sleep", "stress", "adherence")},
            "decision": c.get("decision", ""), "message": c.get("message", ""),
        })

    # Photo sessions only — date + note. Never image bytes (docs/spec/16-safety-privacy.md).
    for ph in logs.get("photos") or []:
        out["photos"].append({
            "member_id": member_id, "date": ph.get("date", ""),
            "note": ph.get("note", ""), "private": True,
        })

    return out


# ---------------------------------------------------------------------------
# rows  ->  browser state
# ---------------------------------------------------------------------------


def profile_from_row(row: dict[str, Any]) -> dict[str, Any]:
    return {
        "onboarded": True,
        "name": row.get("name", ""),
        "age": num(row.get("age"), 26),
        "sex": row.get("sex") or "male",
        "height": num(row.get("height_cm"), 175),
        "startWeight": num(row.get("start_weight_kg"), 80),
        "waist": num(row.get("waist_cm")),
        "activity": num(row.get("activity"), 1.375),
        "goal": row.get("goal") or "fatloss",
        "experience": row.get("experience") or "beginner",
        "district": row.get("district") or "Yunusobod",
        "language": row.get("language") or "en",
        "createdAt": row.get("created_at") or today(),
        "prefs": [],
        "injuries": "",
    }


def plan_from_row(row: dict[str, Any]) -> dict[str, Any]:
    return {
        "startDate": row.get("plan_start") or today(),
        "targetWeight": num(row.get("target_weight_kg")),
        "pace": num(row.get("pace_kg_week"), 0.5),
        "lengthDays": 84,
        "programmeId": row.get("programme_id") or "w1",
        "trainingDays": blob(row.get("training_days"), [0, 2, 4]),
        "overrideKcal": num(row.get("override_kcal")),
        "coachId": row.get("coach_id") or "i1",
    }


def member_state(member_id: str, store: Store) -> dict[str, Any] | None:
    """Reassemble one member's browser-shaped state, or None if unknown."""
    row = next(
        (r for r in store.read("members") if str(r.get("member_id", "")) == member_id), None
    )
    if row is None:
        return None

    def mine(tab: str) -> list[dict[str, Any]]:
        return [r for r in store.read(tab) if str(r.get("member_id", "")) == member_id]

    food: dict[str, list[dict[str, Any]]] = {}
    for r in mine("food_log"):
        food.setdefault(r.get("date", ""), []).append({
            "id": f"{r.get('date','')}_{len(food.get(r.get('date',''), []))}",
            "foodId": r.get("food_id", ""), "name": r.get("name", ""),
            "meal": r.get("meal", "snack"), "portion": r.get("portion", ""),
            "grams": num(r.get("grams"), 0), "kcal": num(r.get("kcal"), 0),
            "p": num(r.get("p"), 0), "c": num(r.get("c"), 0),
            "f": num(r.get("f"), 0), "fibre": num(r.get("fibre"), 0),
        })

    habits = {
        r.get("date", ""): {
            "water": num(r.get("water"), 0), "steps": num(r.get("steps"), 0),
            "sleep": num(r.get("sleep"), 0), "mood": num(r.get("mood"), 0),
            "stress": num(r.get("stress"), 0), "stretch": flag(r.get("stretch")),
        }
        for r in mine("habits")
    }

    return {
        "profile": profile_from_row(row),
        "consents": blob(row.get("consents"), {}),
        "plan": plan_from_row(row),
        "points": num(row.get("points"), 0),
        "favourites": blob(row.get("favourites"), []),
        "challenges": blob(row.get("challenges"), []),
        "membership": {
            "plan": row.get("membership_plan") or "free",
            "since": row.get("created_at") or "",
            "renews": row.get("membership_renews") or None,
            "history": [],
        },
        "logs": {
            "food": food,
            "habits": habits,
            "weights": sorted(
                ({"date": r.get("date", ""), "kg": num(r.get("kg"), 0),
                  "source": r.get("source") or "scale"} for r in mine("weights")),
                key=lambda w: w["date"],
            ),
            "measures": sorted(
                ({"date": r.get("date", ""),
                  **{k: num(r.get(k)) for k in ("waist", "chest", "hip", "thigh", "arm")}}
                 for r in mine("measures")),
                key=lambda m: m["date"],
            ),
            "workouts": [
                {"id": f"w{i}", "date": r.get("date", ""),
                 "programmeId": r.get("programme_id", ""), "title": r.get("title", ""),
                 "duration": num(r.get("duration_min"), 0), "rpe": num(r.get("rpe")),
                 "pain": flag(r.get("pain")), "note": r.get("note", ""),
                 "exercises": blob(r.get("exercises"), [])}
                for i, r in enumerate(mine("workouts"))
            ],
            "checkins": [
                {"date": r.get("date", ""),
                 **{k: num(r.get(k), 0) for k in
                    ("hunger", "energy", "sleep", "stress", "adherence")},
                 "decision": r.get("decision", ""), "message": r.get("message", "")}
                for r in mine("checkins")
            ],
            "photos": [
                {"date": r.get("date", ""), "note": r.get("note", ""), "private": True}
                for r in mine("photos")
            ],
            "lessons": blob(row.get("lessons_done"), []),
            "leads": [],
        },
    }

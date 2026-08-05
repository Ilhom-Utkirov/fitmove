"""Adherence and rule-based churn risk, computed server-side.

The same rules as the browser (assets/js/core/state.js → Calc.churn) and the same
table as docs/spec/11-analytics-churn.md, so a coach reading the dashboard and a member
reading the app never see different numbers.

Deliberately rule-based, not a model: at 100 pilot users a churn model learns noise,
and "no food log for 4 days and the check-in is overdue" is something a coach can act on.
"""

from __future__ import annotations

from datetime import date, datetime, timedelta
from typing import Any

from .state import flag, num
from .stores import Store

# signal -> points (docs/spec/11-analytics-churn.md)
POINTS = {
    "no_app_7d": 30,
    "payment_failed": 25,
    "no_food_4d": 15,
    "workouts_missed": 15,
    "negative_feedback": 15,
    "checkin_missed": 10,
    "coach_ignored": 10,
    "repeated_pauses": 10,
    "community_stopped": 5,
}


def _d(value: Any) -> date | None:
    try:
        return datetime.strptime(str(value)[:10], "%Y-%m-%d").date()
    except (TypeError, ValueError):
        return None


def _days_since(dates: list[Any], today: date) -> int | None:
    parsed = [d for d in (_d(v) for v in dates) if d]
    return (today - max(parsed)).days if parsed else None


def churn(rows: dict[str, list[dict[str, Any]]], today: date | None = None) -> dict[str, Any]:
    """Score one member. `rows` holds that member's rows keyed by tab name."""
    today = today or date.today()
    pts, why = 0, []

    food_gap = _days_since([r.get("date") for r in rows.get("food_log", [])], today)
    if food_gap is None or food_gap >= 4:
        pts += POINTS["no_food_4d"]
        why.append("No food log for 4+ days" if food_gap is not None else "No food logs at all")

    workout_gap = _days_since([r.get("date") for r in rows.get("workouts", [])], today)
    if workout_gap is None or workout_gap >= 7:
        pts += POINTS["no_app_7d"]
        why.append(f"No training activity for {workout_gap} days" if workout_gap is not None
                   else "No workouts logged")

    week_ago = today - timedelta(days=7)
    planned = len(rows.get("_training_days", [])) or 3
    done = sum(1 for r in rows.get("workouts", []) if (_d(r.get("date")) or date.min) >= week_ago)
    if done < max(1, planned - 1):
        pts += POINTS["workouts_missed"]
        why.append("Two or more workouts missed")

    checkin_gap = _days_since([r.get("date") for r in rows.get("checkins", [])], today)
    if checkin_gap is not None and checkin_gap > 7:
        pts += POINTS["checkin_missed"]
        why.append("Weekly check-in missed")

    level = ("Critical" if pts >= 60 else "High" if pts >= 40
             else "Medium" if pts >= 20 else "Low")
    return {"points": pts, "level": level, "signals": why}


def adherence(rows: dict[str, list[dict[str, Any]]], today: date | None = None) -> int:
    """Logging (40%) + training (40%) + habits (20%) over the last 7 days."""
    today = today or date.today()
    week = [today - timedelta(days=i) for i in range(7)]
    week_iso = {d.isoformat() for d in week}

    logged = len({r.get("date") for r in rows.get("food_log", []) if r.get("date") in week_iso})
    planned = len(rows.get("_training_days", [])) or 3
    trained = sum(1 for r in rows.get("workouts", []) if r.get("date") in week_iso)

    hab = 0.0
    for r in rows.get("habits", []):
        if r.get("date") in week_iso:
            hab += ((1 if num(r.get("water"), 0) >= 6 else 0)
                    + (1 if num(r.get("steps"), 0) >= 8000 else 0)) / 2

    score = (logged / 7) * 0.4 + min(1.0, trained / planned) * 0.4 + (hab / 7) * 0.2
    return round(score * 100)


def member_rows(store: Store, member_id: str) -> dict[str, list[dict[str, Any]]]:
    """Collect one member's rows from every tab the scorers read."""
    out: dict[str, list[dict[str, Any]]] = {}
    for tab in ("food_log", "workouts", "habits", "checkins", "weights", "measures"):
        out[tab] = [r for r in store.read(tab) if str(r.get("member_id", "")) == member_id]
    return out


def summarise(store: Store, row: dict[str, Any]) -> dict[str, Any]:
    """One row for the coach/admin client list."""
    from .state import blob  # local import: avoids a cycle at module load

    member_id = str(row.get("member_id", ""))
    rows = member_rows(store, member_id)
    rows["_training_days"] = blob(row.get("training_days"), [0, 2, 4])

    weights = sorted(rows["weights"], key=lambda r: str(r.get("date", "")))
    trend = None
    if weights:
        trend = num(weights[0].get("kg"), 0)
        for w in weights[1:]:
            trend = trend + 0.25 * (num(w.get("kg"), 0) - trend)
        trend = round(trend, 1)

    measures = sorted(rows["measures"], key=lambda r: str(r.get("date", "")))
    waist_delta = None
    if len(measures) > 1:
        first, last = num(measures[0].get("waist")), num(measures[-1].get("waist"))
        if first is not None and last is not None:
            waist_delta = round(last - first, 1)

    risk = churn(rows)
    return {
        "member_id": member_id,
        "name": row.get("name", ""),
        "goal": row.get("goal", ""),
        "district": row.get("district", ""),
        "coach_id": row.get("coach_id", ""),
        "programme_id": row.get("programme_id", ""),
        "membership_plan": row.get("membership_plan", "free"),
        "start_weight_kg": num(row.get("start_weight_kg")),
        "trend_weight_kg": trend,
        "waist_delta_cm": waist_delta,
        "adherence": adherence(rows),
        "logged_days_7": len({
            r.get("date") for r in rows["food_log"]
            if (_d(r.get("date")) or date.min) >= date.today() - timedelta(days=7)
        }),
        "workouts_28": sum(
            1 for r in rows["workouts"]
            if (_d(r.get("date")) or date.min) >= date.today() - timedelta(days=28)
        ),
        "pain_flag": any(flag(r.get("pain")) for r in rows["workouts"][-5:]),
        "churn_points": risk["points"],
        "churn_level": risk["level"],
        "churn_signals": risk["signals"],
    }


def aggregate(summaries: list[dict[str, Any]]) -> dict[str, Any]:
    """Business overview. Aggregates only — never individual body data."""
    total = len(summaries)
    if not total:
        return {"members": 0}

    def median(values: list[float]) -> float | None:
        vals = sorted(v for v in values if v is not None)
        return round(vals[len(vals) // 2], 2) if vals else None

    at_risk = [s for s in summaries if s["churn_points"] >= 40]
    fatloss = [s for s in summaries if s["goal"] == "fatloss"]
    return {
        "members": total,
        "at_risk": len(at_risk),
        "risk_buckets": {
            level: sum(1 for s in summaries if s["churn_level"] == level)
            for level in ("Low", "Medium", "High", "Critical")
        },
        "avg_adherence": round(sum(s["adherence"] for s in summaries) / total),
        "median_waist_change_cm": median([s["waist_delta_cm"] for s in fatloss]),
        "paying": sum(1 for s in summaries if s["membership_plan"] not in ("free", "")),
        "pain_flags": sum(1 for s in summaries if s["pain_flag"]),
    }

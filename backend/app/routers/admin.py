"""Coach and admin views.

Both are aggregate/derived views. Note what is *not* here: no endpoint returns a
member's photo sessions, and the coach endpoint filters by `coach_id` rather than
returning everyone. A real deployment adds per-user auth and an audit row on every
privileged read — see docs/spec/10-admin-operations.md and docs/spec/15-data-model-permissions.md.
"""

from __future__ import annotations

from typing import Any

from fastapi import APIRouter, Depends, Query

from .. import metrics
from ..deps import require_staff_token, store
from ..stores import Store

router = APIRouter(tags=["staff"], dependencies=[Depends(require_staff_token)])


def _summaries(db: Store) -> list[dict[str, Any]]:
    return [metrics.summarise(db, row) for row in db.read("members")]


@router.get("/api/admin/members")
def admin_members(
    risk: str | None = Query(default=None, description="Low | Medium | High | Critical"),
    db: Store = Depends(store),
) -> dict[str, Any]:
    rows = _summaries(db)
    if risk:
        rows = [r for r in rows if r["churn_level"].lower() == risk.lower()]
    rows.sort(key=lambda r: -r["churn_points"])
    return {"count": len(rows), "members": rows}


@router.get("/api/admin/metrics")
def admin_metrics(db: Store = Depends(store)) -> dict[str, Any]:
    summaries = _summaries(db)
    agg = metrics.aggregate(summaries)
    agg["leads"] = len(db.read("leads"))
    agg["support_open"] = sum(
        1 for t in db.read("support") if str(t.get("status", "")).lower() == "open"
    )
    return agg


@router.get("/api/coach/{coach_id}/clients")
def coach_clients(coach_id: str, db: Store = Depends(store)) -> dict[str, Any]:
    rows = [
        metrics.summarise(db, row)
        for row in db.read("members")
        if str(row.get("coach_id", "")) == coach_id
    ]
    rows.sort(key=lambda r: -r["churn_points"])
    needs_attention = [r for r in rows if r["churn_points"] >= 40 or r["pain_flag"]]
    return {
        "coach_id": coach_id,
        "count": len(rows),
        "needs_attention": len(needs_attention),
        "clients": rows,
    }


@router.get("/api/admin/leads")
def admin_leads(db: Store = Depends(store)) -> dict[str, Any]:
    rows = db.read("leads")
    return {"count": len(rows), "leads": rows}

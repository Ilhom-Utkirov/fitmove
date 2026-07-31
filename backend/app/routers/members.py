"""Member state: read, full sync, and incremental log appends.

Two write paths on purpose:

* ``PUT /api/members/{id}`` — the whole state object. Simple, idempotent, and what
  the browser uses. Costs one tab rewrite per changed tab, so it is a pilot-scale
  operation, not a per-keystroke one (the client debounces it).
* ``POST /api/members/{id}/logs/{kind}`` — append rows only. Cheap and the path to
  grow into: it is one API call regardless of how much history exists.
"""

from __future__ import annotations

from typing import Any

from fastapi import APIRouter, Body, Depends, HTTPException

from .. import state as S
from ..deps import store
from ..stores import LOG_TABS, Store

router = APIRouter(prefix="/api/members", tags=["members"])

MEMBER_ID_MAX = 64


def _clean_id(member_id: str) -> str:
    mid = member_id.strip()
    if not mid or len(mid) > MEMBER_ID_MAX or "/" in mid:
        raise HTTPException(400, "Invalid member id")
    return mid


@router.get("/{member_id}")
def get_member(member_id: str, db: Store = Depends(store)) -> dict[str, Any]:
    mid = _clean_id(member_id)
    data = S.member_state(mid, db)
    if data is None:
        # Not an error: the browser treats 404 as "nothing stored yet, keep local state".
        raise HTTPException(404, f"No stored state for member '{mid}'")
    return {"member_id": mid, "state": data}


@router.put("/{member_id}")
def put_member(
    member_id: str,
    payload: dict[str, Any] = Body(...),
    db: Store = Depends(store),
) -> dict[str, Any]:
    """Full sync. Accepts either the state object itself or `{"state": {...}}`."""
    mid = _clean_id(member_id)
    incoming = payload.get("state") if isinstance(payload.get("state"), dict) else payload
    if not isinstance(incoming, dict) or "profile" not in incoming:
        raise HTTPException(400, "Body must be the member state object (with a 'profile' key)")

    db.upsert_row("members", "member_id", mid, S.member_row(mid, incoming))

    written = {}
    for tab, rows in S.log_rows(mid, incoming).items():
        written[tab] = db.replace_member_rows(tab, mid, rows)

    return {"member_id": mid, "synced": written, "store": db.kind}


@router.post("/{member_id}/logs/{kind}")
def append_logs(
    member_id: str,
    kind: str,
    rows: list[dict[str, Any]] = Body(...),
    db: Store = Depends(store),
) -> dict[str, Any]:
    """Append rows to one log tab. `kind` is a tab name (weights, food_log, …)."""
    mid = _clean_id(member_id)
    if kind not in LOG_TABS:
        raise HTTPException(404, f"Unknown log kind '{kind}'. "
                                f"Expected one of: {', '.join(LOG_TABS)}")
    if not isinstance(rows, list):
        raise HTTPException(400, "Body must be a list of rows")
    stamped = [{**r, "member_id": mid} for r in rows]
    return {"member_id": mid, "tab": kind, "appended": db.append(kind, stamped)}


@router.post("/{member_id}/leads")
def add_lead(
    member_id: str,
    payload: dict[str, Any] = Body(...),
    db: Store = Depends(store),
) -> dict[str, Any]:
    """A 'Request trial' lead. The MVP discovery model: leads first, bookings later."""
    mid = _clean_id(member_id)
    row = {
        "date": payload.get("date") or S.today(),
        "member_id": mid,
        "venue_id": payload.get("venueId") or payload.get("venue_id", ""),
        "status": payload.get("status") or "sent",
        "note": payload.get("note", ""),
    }
    if not row["venue_id"]:
        raise HTTPException(400, "venueId is required")
    db.append("leads", [row])
    return {"ok": True, "lead": row}


@router.post("/{member_id}/support")
def add_ticket(
    member_id: str,
    payload: dict[str, Any] = Body(...),
    db: Store = Depends(store),
) -> dict[str, Any]:
    mid = _clean_id(member_id)
    row = {
        "date": payload.get("date") or S.today(),
        "member_id": mid,
        "topic": payload.get("topic", "General"),
        "message": (payload.get("message") or "")[:2000],
        "status": "open",
    }
    if not row["message"]:
        raise HTTPException(400, "message is required")
    db.append("support", [row])
    return {"ok": True, "ticket": row}

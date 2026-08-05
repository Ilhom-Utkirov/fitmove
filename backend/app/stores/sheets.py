"""Google Sheets store.

Honest about what this is: a spreadsheet is a fine database for a pilot's *content*
and for a few dozen members, and a bad one at scale. Sheets gives you no
transactions, no row-level access control, and a hard request quota (roughly 60
requests/minute/user, 300/minute/project) with a 10-million-cell ceiling per
spreadsheet. See docs/spec/20-backend-and-hosting.md for when to migrate and to what.

Two consequences shape this file:
  * every read goes through a short TTL cache, because a Sheets round trip is
    300–800 ms and the quota is per minute, not per second;
  * writes are batched — `replace_member_rows` rewrites a whole tab in two API
    calls rather than issuing one call per row.
"""

from __future__ import annotations

import json
import threading
import time
from typing import Any

import gspread
from google.oauth2.service_account import Credentials

from ..config import settings
from .base import TABS

SCOPES = ["https://www.googleapis.com/auth/spreadsheets"]


class SheetsStore:
    kind = "sheets"

    def __init__(self) -> None:
        self._lock = threading.Lock()
        self._cache: dict[str, tuple[float, list[list[str]]]] = {}
        self._sheet: gspread.Spreadsheet | None = None
        self._tabs: dict[str, gspread.Worksheet] = {}

    # ---------------- connection ----------------

    def _credentials(self) -> Credentials:
        if settings.google_service_account_json:
            info = json.loads(settings.google_service_account_json)
            return Credentials.from_service_account_info(info, scopes=SCOPES)
        path = settings.service_account_path
        if path is None:
            raise RuntimeError("No Google service-account credentials configured")
        return Credentials.from_service_account_file(str(path), scopes=SCOPES)

    def _spreadsheet(self) -> gspread.Spreadsheet:
        if self._sheet is None:
            client = gspread.authorize(self._credentials())
            self._sheet = client.open_by_key(settings.fitmove_sheet_id)
        return self._sheet

    def _worksheet(self, tab: str) -> gspread.Worksheet:
        """Get the tab, creating it (with its header row) if missing."""
        if tab in self._tabs:
            return self._tabs[tab]
        header = TABS.get(tab)
        if header is None:
            raise KeyError(f"Unknown tab '{tab}'")
        sheet = self._spreadsheet()
        try:
            ws = sheet.worksheet(tab)
        except gspread.WorksheetNotFound:
            ws = sheet.add_worksheet(title=tab, rows=200, cols=max(len(header), 10))
            ws.update(range_name="A1", values=[header])
        self._tabs[tab] = ws
        return ws

    def ping(self) -> bool:
        try:
            self._spreadsheet()
            return True
        except Exception:
            return False

    # ---------------- reads ----------------

    def _values(self, tab: str) -> list[list[str]]:
        ttl = max(0, settings.sheets_cache_ttl)
        now = time.monotonic()
        with self._lock:
            hit = self._cache.get(tab)
            if hit and ttl and (now - hit[0]) < ttl:
                return hit[1]
        values = self._worksheet(tab).get_all_values()
        with self._lock:
            self._cache[tab] = (now, values)
        return values

    def _invalidate(self, tab: str) -> None:
        with self._lock:
            self._cache.pop(tab, None)

    def read(self, tab: str) -> list[dict[str, Any]]:
        values = self._values(tab)
        if not values:
            return []
        header = [h.strip() for h in values[0]]
        rows: list[dict[str, Any]] = []
        for raw in values[1:]:
            if not any(str(c).strip() for c in raw):
                continue  # skip blank rows people leave behind
            padded = list(raw) + [""] * (len(header) - len(raw))
            rows.append({h: padded[i] for i, h in enumerate(header) if h})
        return rows

    # ---------------- writes ----------------

    def _as_row(self, tab: str, row: dict[str, Any]) -> list[Any]:
        return [_cell(row.get(col, "")) for col in TABS[tab]]

    def append(self, tab: str, rows: list[dict[str, Any]]) -> int:
        if not rows:
            return 0
        ws = self._worksheet(tab)
        ws.append_rows([self._as_row(tab, r) for r in rows], value_input_option="RAW")
        self._invalidate(tab)
        return len(rows)

    def replace_member_rows(self, tab: str, member_id: str, rows: list[dict[str, Any]]) -> int:
        """Read → filter out this member → rewrite the tab. Two API calls total.

        Fine at pilot scale. Past a few thousand rows, switch to append-only logs
        (the /logs/{kind} endpoint) or move this tab to a real database.
        """
        header = TABS[tab]
        existing = self.read(tab)
        kept = [r for r in existing if str(r.get("member_id", "")) != member_id]
        grid = [header]
        grid += [[_cell(r.get(c, "")) for c in header] for r in kept]
        grid += [self._as_row(tab, r) for r in rows]

        ws = self._worksheet(tab)
        ws.clear()
        ws.update(range_name="A1", values=grid, value_input_option="RAW")
        self._invalidate(tab)
        return len(rows)

    def upsert_row(self, tab: str, key: str, value: str, row: dict[str, Any]) -> None:
        header = TABS[tab]
        existing = self.read(tab)
        ws = self._worksheet(tab)
        for i, current in enumerate(existing):
            if str(current.get(key, "")) == value:
                merged = {**current, **row}
                ws.update(  # +2 for the header row and 1-based indexing
                    range_name=f"A{i + 2}",
                    values=[[_cell(merged.get(c, "")) for c in header]],
                    value_input_option="RAW",
                )
                self._invalidate(tab)
                return
        self.append(tab, [row])


def _cell(value: Any) -> Any:
    """Sheets cells hold scalars; anything structured becomes compact JSON."""
    if value is None:
        return ""
    if isinstance(value, bool):
        return "TRUE" if value else "FALSE"
    if isinstance(value, (list, dict)):
        return json.dumps(value, ensure_ascii=False, separators=(",", ":"))
    return value

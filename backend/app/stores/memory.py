"""In-memory store — the zero-setup default.

Used when no Google credentials are configured, so `uvicorn app.main:app` works
immediately. Data lives in the process and is lost on restart.
"""

from __future__ import annotations

from typing import Any

from .base import TABS


class MemoryStore:
    kind = "memory"

    def __init__(self) -> None:
        self._data: dict[str, list[dict[str, Any]]] = {tab: [] for tab in TABS}

    def ping(self) -> bool:
        return True

    def read(self, tab: str) -> list[dict[str, Any]]:
        return list(self._data.get(tab, []))

    def append(self, tab: str, rows: list[dict[str, Any]]) -> int:
        self._data.setdefault(tab, []).extend(rows)
        return len(rows)

    def replace_member_rows(self, tab: str, member_id: str, rows: list[dict[str, Any]]) -> int:
        kept = [r for r in self._data.get(tab, []) if str(r.get("member_id")) != member_id]
        self._data[tab] = kept + rows
        return len(rows)

    def upsert_row(self, tab: str, key: str, value: str, row: dict[str, Any]) -> None:
        table = self._data.setdefault(tab, [])
        for i, existing in enumerate(table):
            if str(existing.get(key)) == value:
                table[i] = {**existing, **row}
                return
        table.append(row)

"""CSV-file store — the same tables as the Google Sheet, kept in `data/`.

This is the default store, and it is the one to reach for first. It needs no
Google Cloud project, no service account and no network: the content tables are
committed to the repository, so `python run.py` gives you a working, *persistent*
backend on a fresh clone.

The trade against Sheets is collaboration, not correctness — two people cannot
edit `data/foods.csv` at the same time the way they can edit a shared spreadsheet.
Everything else is better: no quota, no 300–800 ms round trip, and the content is
reviewable in a pull request.

Files are written UTF-8 with a BOM and CRLF endings so Excel opens them cleanly
on Windows, which is what the people editing them actually use.
See docs/guides/data-guide.md for the format, and docs/spec/20-backend-and-hosting.md for when to
outgrow it.
"""

from __future__ import annotations

import csv
import json
import logging
import threading
from pathlib import Path
from typing import Any

from .base import TABS

log = logging.getLogger("fitmove.store.csv")


class CsvStore:
    kind = "csv"

    def __init__(self, root: Path) -> None:
        self.root = root
        self._lock = threading.RLock()      # re-entrant: append() is called from replace/upsert
        self.root.mkdir(parents=True, exist_ok=True)

    # ---------------- helpers ----------------

    def _path(self, tab: str) -> Path:
        if tab not in TABS:
            raise KeyError(f"Unknown tab '{tab}'")
        return self.root / f"{tab}.csv"

    def ping(self) -> bool:
        return self.root.is_dir()

    @staticmethod
    def _cell(value: Any) -> str:
        """One cell holds one scalar. Lists become 'a | b'; objects become JSON."""
        if value is None:
            return ""
        if isinstance(value, bool):
            return "TRUE" if value else "FALSE"
        if isinstance(value, list):
            # a list of plain values is far more readable pipe-joined than as JSON
            if all(isinstance(v, (str, int, float)) and not isinstance(v, bool) for v in value):
                return " | ".join(str(v) for v in value)
            return json.dumps(value, ensure_ascii=False, separators=(",", ":"))
        if isinstance(value, dict):
            return json.dumps(value, ensure_ascii=False, separators=(",", ":"))
        return str(value)

    def _write(self, tab: str, rows: list[dict[str, Any]]) -> None:
        header = TABS[tab]
        path = self._path(tab)
        tmp = path.with_suffix(".csv.tmp")
        # utf-8-sig + \r\n: what Excel expects. Write to a temp file and replace,
        # so a crash mid-write cannot leave a half-written table behind.
        with tmp.open("w", encoding="utf-8-sig", newline="") as fh:
            writer = csv.writer(fh, lineterminator="\r\n")
            writer.writerow(header)
            for row in rows:
                writer.writerow([self._cell(row.get(col, "")) for col in header])
        tmp.replace(path)

    # ---------------- reads ----------------

    def read(self, tab: str) -> list[dict[str, Any]]:
        path = self._path(tab)
        if not path.exists():
            return []
        try:
            with path.open("r", encoding="utf-8-sig", newline="") as fh:
                rows = [
                    {(k or "").strip(): (v or "").strip() for k, v in row.items() if k}
                    for row in csv.DictReader(fh)
                    # skip the blank lines people leave at the bottom of a spreadsheet
                    if any((v or "").strip() for v in row.values())
                ]
            return rows
        except (OSError, UnicodeDecodeError, csv.Error) as exc:
            log.warning("Could not read %s (%s) — treating it as empty.", path.name, exc)
            return []

    # ---------------- writes ----------------

    def append(self, tab: str, rows: list[dict[str, Any]]) -> int:
        if not rows:
            return 0
        with self._lock:
            self._write(tab, self.read(tab) + list(rows))
        return len(rows)

    def replace_member_rows(self, tab: str, member_id: str, rows: list[dict[str, Any]]) -> int:
        with self._lock:
            kept = [r for r in self.read(tab) if str(r.get("member_id", "")) != member_id]
            self._write(tab, kept + list(rows))
        return len(rows)

    def upsert_row(self, tab: str, key: str, value: str, row: dict[str, Any]) -> None:
        with self._lock:
            existing = self.read(tab)
            for i, current in enumerate(existing):
                if str(current.get(key, "")) == value:
                    existing[i] = {**current, **row}
                    self._write(tab, existing)
                    return
            self._write(tab, existing + [row])

"""Store selection: Google Sheets if configured, else the CSV files, else memory.

Sheets wins when it is configured because choosing it is an explicit act — you
only set a sheet id if you want the team editing live. Otherwise `data/*.csv` is
the default: persistent, committed, and working on a fresh clone with no setup.
"""

from __future__ import annotations

import logging

from ..config import settings
from .base import CONTENT_TABS, LOG_TABS, TABS, Store
from .memory import MemoryStore

log = logging.getLogger("fitmove.store")

_store: Store | None = None


def get_store() -> Store:
    global _store
    if _store is not None:
        return _store

    if settings.sheets_configured:
        try:
            from .sheets import SheetsStore

            store = SheetsStore()
            if store.ping():
                log.info("Using Google Sheets store (sheet %s)", settings.fitmove_sheet_id[:8] + "…")
                _store = store
                return _store
            log.warning("Sheet configured but unreachable — check that it is shared with the "
                        "service-account email as an Editor. Falling back to the in-memory store.")
        except ImportError:
            log.warning("gspread/google-auth not installed — falling back to the in-memory store. "
                        "Run: pip install -r requirements.txt")
        except Exception as exc:  # bad JSON, wrong id, revoked key…
            log.warning("Google Sheets unavailable (%s) — falling back to the in-memory store.", exc)
    if settings.use_csv_store:
        try:
            from .csvfiles import CsvStore

            store = CsvStore(settings.data_dir)
            if store.ping():
                log.info("Using the CSV store (%s)", settings.data_dir)
                _store = store
                return _store
            log.warning("Data folder %s is not usable — falling back to the in-memory store.",
                        settings.data_dir)
        except Exception as exc:
            log.warning("CSV store unavailable (%s) — falling back to the in-memory store.", exc)

    log.info("Using the in-memory store (data is lost when the process exits).")
    _store = MemoryStore()
    return _store


__all__ = ["get_store", "Store", "TABS", "LOG_TABS", "CONTENT_TABS"]

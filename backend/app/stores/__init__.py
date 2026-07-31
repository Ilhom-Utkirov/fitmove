"""Store selection: Google Sheets when configured, in-memory otherwise."""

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
    else:
        log.info("No Sheets credentials configured — using the in-memory store "
                 "(data is lost when the process exits).")

    _store = MemoryStore()
    return _store


__all__ = ["get_store", "Store", "TABS", "LOG_TABS", "CONTENT_TABS"]

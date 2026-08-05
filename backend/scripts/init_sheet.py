"""Create every tab with its header row in your Google Sheet, and fill it from data/*.csv.

    cd backend
    python scripts/init_sheet.py            # create/repair all tabs
    python scripts/init_sheet.py --seed     # also copy data/*.csv into them
    python scripts/init_sheet.py --seed --force   # overwrite tabs that already have rows

Safe to re-run: existing tabs keep their data; only missing tabs and wrong header rows
are written. `--seed` skips any tab that already has rows unless you pass `--force`.

The CSV files in data/ are the source of truth (see docs/guides/data-guide.md). This script is
the one-way door from there into a Sheet, for when the team wants to edit together.
"""

from __future__ import annotations

import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

from app.config import settings  # noqa: E402
from app.stores.base import TABS  # noqa: E402
from app.stores.csvfiles import CsvStore  # noqa: E402

#: Tabs worth copying up. Member logs are left alone — they belong to the app.
SEEDABLE = ("foods", "exercises", "recipes", "programmes", "programme_blocks",
            "tracks", "lessons", "venues", "challenges", "users")


def main() -> int:
    if not settings.sheets_configured:
        print("✗ Sheets not configured.\n"
              "  Set FITMOVE_SHEET_ID and provide credentials in backend/.env\n"
              "  (copy backend/.env.example and follow the comments).\n"
              "\n"
              "  You do not need a Sheet at all to run FitMove — data/*.csv is the\n"
              "  default store and works out of the box. See docs/guides/data-guide.md.")
        return 1

    from app.stores.sheets import SheetsStore

    store = SheetsStore()
    if not store.ping():
        print("✗ Could not open the sheet. Two things to check:\n"
              "  1. FITMOVE_SHEET_ID is the id from the sheet URL\n"
              "  2. the sheet is SHARED with the service-account client_email as an Editor")
        return 1

    print(f"Opening sheet {settings.fitmove_sheet_id}")
    for tab, header in TABS.items():
        ws = store._worksheet(tab)          # creates it if missing
        existing = [h.strip() for h in ws.row_values(1)]
        if existing != header:
            ws.update(range_name="A1", values=[header])
            print(f"  ✓ {tab:<18} header written ({len(header)} columns)")
        else:
            print(f"  · {tab:<18} ok")

    if "--seed" in sys.argv:
        seed(store, force="--force" in sys.argv)

    print("\nDone. Open the sheet — every tab is there with its columns.")
    return 0


def seed(store, force: bool = False) -> None:
    """Copy data/*.csv into the matching tabs."""
    source = CsvStore(settings.data_dir)
    print(f"\nSeeding from {settings.data_dir}")

    for tab in SEEDABLE:
        rows = source.read(tab)
        if not rows:
            print(f"  · {tab:<18} no CSV file — skipped")
            continue
        if store.read(tab) and not force:
            print(f"  · {tab:<18} already has rows — left alone (use --force to replace)")
            continue
        if force:
            ws = store._worksheet(tab)
            ws.clear()
            ws.update(range_name="A1", values=[TABS[tab]])
            store._invalidate(tab)
        store.append(tab, rows)
        print(f"  ✓ {tab:<18} {len(rows)} rows")

    print("\n  Note: `users` carries demo password hashes. Anyone with the sheet link can\n"
          "  read them — do not put real accounts in a publicly shared spreadsheet.")


if __name__ == "__main__":
    raise SystemExit(main())

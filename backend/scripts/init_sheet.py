"""Create every tab with its header row in your Google Sheet.

    cd backend
    python scripts/init_sheet.py            # create/repair all tabs
    python scripts/init_sheet.py --seed     # also copy the built-in content into them

Safe to re-run: existing tabs keep their data; only missing tabs and missing header
rows are written. `--seed` skips any content tab that already has rows.
"""

from __future__ import annotations

import json
import re
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

from app.config import settings  # noqa: E402
from app.stores.base import TABS  # noqa: E402

REPO = Path(__file__).resolve().parent.parent.parent


def main() -> int:
    if not settings.sheets_configured:
        print("✗ Sheets not configured.\n"
              "  Set FITMOVE_SHEET_ID and provide credentials in backend/.env\n"
              "  (copy backend/.env.example and follow the comments).")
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
        existing = ws.row_values(1)
        if [h.strip() for h in existing] != header:
            ws.update(range_name="A1", values=[header])
            print(f"  ✓ {tab:<12} header written ({len(header)} columns)")
        else:
            print(f"  · {tab:<12} ok")

    if "--seed" in sys.argv:
        seed(store)

    print("\nDone. Open the sheet — every tab is there with its columns.")
    return 0


# ---------------------------------------------------------------------------
# Seeding: lift the built-in content out of the JS data files so the sheet
# starts populated instead of empty.
# ---------------------------------------------------------------------------


def seed(store) -> None:
    print("\nSeeding content tabs from assets/js/data/*.js")
    for tab, rows in (
        ("foods", _foods()),
        ("exercises", _exercises()),
        ("challenges", _challenges()),
    ):
        if store.read(tab):
            print(f"  · {tab:<12} already has rows — left alone")
            continue
        if not rows:
            print(f"  ! {tab:<12} could not parse the source file — skipped")
            continue
        store.append(tab, rows)
        print(f"  ✓ {tab:<12} {len(rows)} rows")


def _js(name: str) -> str:
    path = REPO / "assets" / "js" / "data" / name
    return path.read_text(encoding="utf-8") if path.exists() else ""


def _foods() -> list[dict]:
    """Parse the FOODS array well enough to seed the sheet.

    Deliberately a regex rather than a JS parser: this runs once, and a wrong row is
    visible and fixable in the spreadsheet.
    """
    src = _js("foods.js")
    out: list[dict] = []
    pattern = re.compile(
        r"\{\s*id:\s*'([^']+)',\s*name:\s*'((?:[^'\\]|\\.)*)'"
        r"(?:,\s*alt:\s*'((?:[^'\\]|\\.)*)')?"
        r",\s*emoji:\s*'([^']*)',\s*cat:\s*'([^']+)',\s*per100:\s*\{([^}]*)\}",
        re.S,
    )
    for m in pattern.finditer(src):
        fid, name, alt, emoji, cat, per100 = m.groups()
        nums = dict(re.findall(r"(\w+):\s*([\d.]+)", per100))
        tail = src[m.end():m.end() + 900]
        portions = [
            {"n": pn.replace("\\'", "'"), "g": int(pg)}
            for pn, pg in re.findall(r"n:\s*'((?:[^'\\]|\\.)*)',\s*g:\s*(\d+)", tail)
        ]
        variants = [
            {"n": vn.replace("\\'", "'"), "f": float(vf)}
            for vn, vf in re.findall(r"n:\s*'((?:[^'\\]|\\.)*)',\s*f:\s*([\d.]+)", tail)
        ]
        out.append({
            "id": fid, "name": name.replace("\\'", "'"), "alt": (alt or "").replace("\\'", "'"),
            "emoji": emoji, "cat": cat,
            "kcal": nums.get("kcal", 0), "protein": nums.get("p", 0),
            "carbs": nums.get("c", 0), "fat": nums.get("f", 0), "fibre": nums.get("fibre", 0),
            "portions": json.dumps(portions, ensure_ascii=False),
            "variants": json.dumps(variants, ensure_ascii=False) if variants else "",
        })
    return out


def _exercises() -> list[dict]:
    src = _js("exercises.js")
    out: list[dict] = []
    for m in re.finditer(
        r"\{\s*id:\s*'([^']+)',\s*name:\s*'((?:[^'\\]|\\.)*)',\s*emoji:\s*'([^']*)',"
        r"\s*muscles:\s*\[([^\]]*)\],\s*equip:\s*'((?:[^'\\]|\\.)*)',\s*level:\s*'([^']+)'",
        src, re.S,
    ):
        eid, name, emoji, muscles, equip, level = m.groups()
        out.append({
            "id": eid, "name": name.replace("\\'", "'"), "emoji": emoji,
            "muscles": " | ".join(re.findall(r"'([^']+)'", muscles)),
            "equip": equip.replace("\\'", "'"), "level": level,
            "how": "", "mistakes": "", "easier": "", "harder": "", "home": "", "avoid": "",
        })
    return out


def _challenges() -> list[dict]:
    src = _js("social.js")
    out: list[dict] = []
    for m in re.finditer(
        r"\{\s*id:\s*'(ch\d+)',\s*title:\s*'((?:[^'\\]|\\.)*)',\s*emoji:\s*'([^']*)',"
        r"\s*metric:\s*'([^']*)',\s*team:\s*(true|false),\s*days:\s*(\d+),\s*joined:\s*(\d+)",
        src, re.S,
    ):
        cid, title, emoji, metric, team, days, joined = m.groups()
        out.append({
            "id": cid, "title": title.replace("\\'", "'"), "emoji": emoji, "metric": metric,
            "team": team.upper(), "days": days, "joined": joined,
            "reward": "", "sponsor": "", "rules": "",
        })
    return out


if __name__ == "__main__":
    raise SystemExit(main())

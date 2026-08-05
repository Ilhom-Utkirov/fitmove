"""Store interface + the tab/table schema.

This module is the seam between FitMove and whatever holds the data. `SheetsStore`
implements it against Google Sheets; `MemoryStore` implements it in a dict. A
Postgres/D1 implementation would add one more file here and change nothing else.

Column names are the same as the eventual SQL column names (docs/spec/15-data-model-permissions.md),
so a Sheets → Postgres migration is a straight copy rather than a re-model.
"""

from __future__ import annotations

from typing import Any, Protocol

# ---------------------------------------------------------------------------
# Tab (table) schema. First column of every member-scoped tab is member_id.
# ---------------------------------------------------------------------------

TABS: dict[str, list[str]] = {
    # ---- member data ----
    "members": [
        "member_id", "name", "age", "sex", "height_cm", "start_weight_kg", "waist_cm",
        "activity", "goal", "experience", "district", "language", "coach_id", "created_at",
        "plan_start", "target_weight_kg", "pace_kg_week", "programme_id", "training_days",
        "override_kcal", "membership_plan", "membership_renews", "points",
        "consents", "lessons_done", "favourites", "challenges", "updated_at",
    ],
    "weights": ["member_id", "date", "kg", "source"],
    "measures": ["member_id", "date", "waist", "chest", "hip", "thigh", "arm"],
    "food_log": [
        "member_id", "date", "meal", "food_id", "name", "portion", "grams",
        "kcal", "p", "c", "f", "fibre", "method", "logged_at",
    ],
    "workouts": [
        "member_id", "date", "programme_id", "title", "duration_min",
        "rpe", "pain", "note", "exercises",
    ],
    "habits": ["member_id", "date", "water", "steps", "sleep", "mood", "stress", "stretch"],
    "checkins": [
        "member_id", "date", "hunger", "energy", "sleep", "stress",
        "adherence", "decision", "message",
    ],
    # Photo *sessions* only — never image bytes. See docs/spec/16-safety-privacy.md.
    "photos": ["member_id", "date", "note", "private"],
    "leads": ["date", "member_id", "venue_id", "status", "note"],
    "support": ["date", "member_id", "topic", "message", "status"],

    # ---- accounts ----
    # `password_hash` is sha256("<user_id>:<password>"). Never the password.
    "users": [
        "user_id", "email", "name", "password_hash", "role",
        "member_id", "status", "created_at",
    ],

    # ---- content the team edits by hand ----
    "foods": [
        "id", "name", "alt", "emoji", "cat",
        "kcal", "protein", "carbs", "fat", "fibre", "portions", "variants",
    ],
    "exercises": [
        "id", "name", "emoji", "image", "muscles", "equip", "level",
        "how", "mistakes", "easier", "harder", "home", "avoid",
    ],
    "recipes": [
        "id", "name", "cat", "emoji", "image",
        "kcal", "protein", "carbs", "fat", "minutes",
        "desc", "ingredients", "steps", "tags",
    ],
    # A programme's sections live in their own table, joined by programme_id —
    # two levels of nesting do not fit in one spreadsheet cell.
    "programmes": [
        "id", "name", "emoji", "image", "level", "place",
        "days", "weeks", "goal", "equip", "desc", "tips",
    ],
    "programme_blocks": ["programme_id", "block_order", "title", "items"],
    "tracks": ["id", "title", "emoji", "desc"],
    "lessons": [
        "id", "track", "title", "minutes", "body", "why", "myth", "fact",
        "action", "habit", "sources", "review", "reviewed", "warning",
    ],
    "venues": [
        "id", "name", "emoji", "image", "district", "rating", "reviews", "price_from",
        "verified", "sponsored", "trial", "activities", "facilities", "hours",
        "equipment", "trainers", "cancel",
    ],
    "challenges": [
        "id", "title", "emoji", "metric", "team", "days", "joined",
        "reward", "sponsor", "rules",
    ],
}

#: Tabs holding per-member log rows, and the member-state key each maps to.
LOG_TABS = {
    "weights": "weights",
    "measures": "measures",
    "food_log": "food",
    "workouts": "workouts",
    "habits": "habits",
    "checkins": "checkins",
    "photos": "photos",
}

#: Tabs a client may read as reference content.
CONTENT_TABS = ("foods", "exercises", "recipes", "programmes", "programme_blocks",
                "tracks", "lessons", "venues", "challenges")


class Store(Protocol):
    """Everything the API needs from a data store."""

    kind: str

    def ping(self) -> bool:
        """True when the store is reachable."""

    def read(self, tab: str) -> list[dict[str, Any]]:
        """All rows of a tab, as dicts keyed by header."""

    def append(self, tab: str, rows: list[dict[str, Any]]) -> int:
        """Append rows. Returns the number written."""

    def replace_member_rows(self, tab: str, member_id: str, rows: list[dict[str, Any]]) -> int:
        """Replace every row for one member in a tab. Returns the number written."""

    def upsert_row(self, tab: str, key: str, value: str, row: dict[str, Any]) -> None:
        """Insert or update the single row where `key == value`."""

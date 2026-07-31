"""Settings, loaded from environment / backend/.env."""

from __future__ import annotations

from pathlib import Path

from pydantic_settings import BaseSettings, SettingsConfigDict

BACKEND_DIR = Path(__file__).resolve().parent.parent
REPO_DIR = BACKEND_DIR.parent


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=BACKEND_DIR / ".env", env_file_encoding="utf-8", extra="ignore"
    )

    # --- CSV files (the default store) ---
    #: Folder holding data/*.csv. Relative paths resolve from the repository root.
    fitmove_data_dir: str = "data"
    use_csv_store: bool = True

    # --- Google Sheets ---
    google_service_account_file: str = "service-account.json"
    google_service_account_json: str = ""
    fitmove_sheet_id: str = ""
    sheets_cache_ttl: int = 30

    # --- Coach Vita ---
    anthropic_api_key: str = ""
    anthropic_model: str = "claude-opus-5"

    # --- server ---
    port: int = 8787
    cors_origins: str = "*"
    fitmove_api_token: str = ""

    @property
    def service_account_path(self) -> Path | None:
        if not self.google_service_account_file:
            return None
        p = Path(self.google_service_account_file)
        if not p.is_absolute():
            p = BACKEND_DIR / p
        return p if p.exists() else None

    @property
    def data_dir(self) -> Path:
        p = Path(self.fitmove_data_dir)
        return p if p.is_absolute() else REPO_DIR / p

    @property
    def sheets_configured(self) -> bool:
        """True when we have both a sheet id and some form of credentials."""
        has_creds = bool(self.google_service_account_json) or self.service_account_path is not None
        return bool(self.fitmove_sheet_id) and has_creds

    @property
    def origins(self) -> list[str]:
        raw = (self.cors_origins or "*").strip()
        if raw == "*":
            return ["*"]
        return [o.strip() for o in raw.split(",") if o.strip()]


settings = Settings()

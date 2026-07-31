"""FitMove backend — FastAPI app.

Run it:
    cd backend
    pip install -r requirements.txt
    python run.py                       # or: uvicorn app.main:app --reload --port 8787

It works with no configuration at all (in-memory store, offline coach). Add a Google
Sheet and an Anthropic key to turn on persistence and the real AI coach — see
backend/README.md.
"""

from __future__ import annotations

import logging
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

from . import __version__
from .config import REPO_DIR, settings
from .routers import admin, chat, content, members
from .stores import TABS, get_store

logging.basicConfig(level=logging.INFO, format="%(levelname)s %(name)s: %(message)s")
log = logging.getLogger("fitmove")


@asynccontextmanager
async def lifespan(_app: FastAPI):
    db = get_store()
    log.info("FitMove API %s — store=%s, ai=%s", __version__, db.kind,
             "on" if settings.anthropic_api_key else "off (offline coach)")
    if not settings.fitmove_api_token:
        log.warning("FITMOVE_API_TOKEN is empty — /api/admin/* and /api/coach/* are "
                    "unauthenticated. Set it before exposing this beyond localhost.")
    yield


app = FastAPI(
    title="FitMove API",
    version=__version__,
    lifespan=lifespan,
    description=(
        "Backend for the FitMove platform prototype. Data lives in Google Sheets "
        "(or memory when unconfigured). See docs/20-backend-and-hosting.md."
    ),
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.origins,
    allow_credentials=False,
    allow_methods=["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allow_headers=["*"],
)

app.include_router(chat.router)
app.include_router(content.router)
app.include_router(members.router)
app.include_router(admin.router)


@app.get("/api/health", tags=["health"])
def health() -> dict[str, object]:
    """What the front end calls to decide whether to use this backend."""
    db = get_store()
    return {
        "status": "ok",
        "version": __version__,
        "store": db.kind,
        "sheet_configured": settings.sheets_configured,
        "ai": bool(settings.anthropic_api_key),
        "model": settings.anthropic_model if settings.anthropic_api_key else None,
        "tabs": list(TABS),
        "staff_endpoints_protected": bool(settings.fitmove_api_token),
    }


# Serve the prototype itself from the repository root, so one process gives you
# the whole app at http://localhost:8787. Mounted last so /api/* wins.
if (REPO_DIR / "index.html").exists():
    app.mount("/", StaticFiles(directory=str(REPO_DIR), html=True), name="site")
else:  # pragma: no cover - only when the backend is deployed on its own
    log.info("No index.html next to backend/ — serving the API only.")

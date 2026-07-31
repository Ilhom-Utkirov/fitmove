"""Convenience launcher:  python run.py"""

from __future__ import annotations

import uvicorn

from app.config import settings

if __name__ == "__main__":
    print(f"\n💪 FitMove API → http://localhost:{settings.port}")
    print(f"   docs         → http://localhost:{settings.port}/docs")
    print(f"   the app      → http://localhost:{settings.port}/\n")
    uvicorn.run("app.main:app", host="0.0.0.0", port=settings.port, reload=True)

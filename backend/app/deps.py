"""Shared dependencies.

The token check below is a shared secret, not real authentication — good enough to
keep a pilot dashboard off the open internet, not good enough for production.
Production needs per-user sessions and the RBAC model in
docs/spec/15-data-model-permissions.md, where a coach can only read *their* clients.
"""

from __future__ import annotations

from fastapi import Header, HTTPException, status

from .config import settings
from .stores import Store, get_store


def store() -> Store:
    return get_store()


def require_staff_token(authorization: str = Header(default="")) -> None:
    """Guards /api/admin/* and /api/coach/*. Open when no token is configured."""
    expected = settings.fitmove_api_token
    if not expected:
        return
    supplied = authorization.removeprefix("Bearer ").strip()
    if supplied != expected:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Staff endpoints require 'Authorization: Bearer <FITMOVE_API_TOKEN>'",
        )

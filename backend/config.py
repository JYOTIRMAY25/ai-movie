"""
CineVerse AI — Configuration loader.

Reads variables from d:\\moive\\.env WITHOUT ever modifying or overwriting it.
Separates development and production behavior via ENVIRONMENT.
"""

from __future__ import annotations

import logging
import os
import secrets
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent.parent


def _load_env_file(path: Path) -> None:
    if not path.exists():
        return
    with path.open(encoding="utf-8") as f:
        for line in f:
            stripped = line.strip()
            if not stripped or stripped.startswith("#") or "=" not in stripped:
                continue
            key, val = stripped.split("=", 1)
            key = key.strip()
            val = val.strip().strip('"').strip("'")
            if key and key not in os.environ:
                os.environ[key] = val


_load_env_file(BASE_DIR / ".env")

ENVIRONMENT: str = os.environ.get("ENVIRONMENT", "development").strip().lower()
IS_PRODUCTION: bool = ENVIRONMENT == "production"
DEBUG: bool = os.environ.get("DEBUG", "false" if IS_PRODUCTION else "true").strip().lower() in ("1", "true", "yes")
LOG_LEVEL: str = os.environ.get("LOG_LEVEL", "INFO").strip().upper()

TMDB_API_KEY: str = os.environ.get("TMDB_API_KEY", "").strip()
TMDB_BASE_URL: str = os.environ.get("TMDB_BASE_URL", "https://api.themoviedb.org/3").rstrip("/")

_raw_db_url: str = os.environ.get(
    "DATABASE_URL",
    "postgresql+psycopg2://postgres:postgres@localhost:5432/cineverse_ai",
).strip()
# Normalize managed PostgreSQL URLs (Render/Railway/Heroku emit postgres:// or postgresql://)
if _raw_db_url.startswith("postgres://"):
    DATABASE_URL: str = _raw_db_url.replace("postgres://", "postgresql+psycopg2://", 1)
elif _raw_db_url.startswith("postgresql://"):
    DATABASE_URL = _raw_db_url.replace("postgresql://", "postgresql+psycopg2://", 1)
else:
    DATABASE_URL = _raw_db_url

_raw_jwt = os.environ.get("JWT_SECRET_KEY", "").strip()
JWT_CONFIGURED_SECRET: bool = bool(_raw_jwt) and len(_raw_jwt) >= 32
JWT_SECRET_KEY: str = _raw_jwt or secrets.token_urlsafe(48)
JWT_ALGORITHM: str = os.environ.get("JWT_ALGORITHM", "HS256").strip()
JWT_ACCESS_TOKEN_EXPIRE_MINUTES: int = int(os.environ.get("JWT_ACCESS_TOKEN_EXPIRE_MINUTES", "10080"))

_RAW_CORS = os.environ.get(
    "CORS_ORIGINS",
    "http://127.0.0.1:5173,http://localhost:5173",
)
CORS_ORIGINS: list[str] = [o.strip() for o in _RAW_CORS.split(",") if o.strip() and o.strip() != "*"]

AUTH_CONFIGURED_DB: bool = bool(os.environ.get("DATABASE_URL", "").strip())

# Cookie & CSRF security settings (Secure defaults to True in production)
AUTH_COOKIE_NAME: str = os.environ.get("AUTH_COOKIE_NAME", "cineverse_session").strip()
CSRF_COOKIE_NAME: str = os.environ.get("CSRF_COOKIE_NAME", "cineverse_csrf").strip()
CSRF_HEADER_NAME: str = "X-CSRF-Token"
COOKIE_SECURE: bool = os.environ.get("COOKIE_SECURE", "true" if IS_PRODUCTION else "false").strip().lower() in ("1", "true", "yes")
COOKIE_SAMESITE: str = os.environ.get("COOKIE_SAMESITE", "lax").strip().lower()

# Rate limiting (per IP, sliding 60s window)
RATE_LIMIT_ENABLED: bool = os.environ.get("RATE_LIMIT_ENABLED", "true").strip().lower() in ("1", "true", "yes")
RATE_LIMIT_LOGIN_PER_MIN: int = int(os.environ.get("RATE_LIMIT_LOGIN_PER_MIN", "10"))
RATE_LIMIT_REGISTER_PER_MIN: int = int(os.environ.get("RATE_LIMIT_REGISTER_PER_MIN", "6"))
RATE_LIMIT_DISCOVER_PER_MIN: int = int(os.environ.get("RATE_LIMIT_DISCOVER_PER_MIN", "25"))

if IS_PRODUCTION:
    _log = logging.getLogger("cineverse.config")
    if not JWT_CONFIGURED_SECRET:
        _log.critical("JWT_SECRET_KEY is missing or shorter than 32 chars in production!")
    if not CORS_ORIGINS:
        _log.critical("CORS_ORIGINS is empty or wildcard-only in production!")

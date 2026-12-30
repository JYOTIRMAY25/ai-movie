# CineVerse AI — Production Deployment Guide

This guide covers deploying **CineVerse AI** (React/Vite frontend, FastAPI backend, and PostgreSQL 16 database) safely to production.

---

## 1. Architecture Overview
- **Frontend (`frontend/`):** Static React 19 + Vite SPA served via CDN (Vercel / Netlify / Cloudflare Pages) or Nginx (`frontend/Dockerfile`).
- **Backend (`backend/`):** FastAPI application (`Dockerfile.api`) serving TMDB integration, hybrid TF-IDF recommendations, Argon2id/JWT auth, watchlists, ratings/reviews, and taste analytics.
- **Database:** Managed PostgreSQL 16 (Neon, Supabase, Render PostgreSQL, Railway, or AWS RDS).
- **Secrets Policy:** `TMDB_API_KEY`, `DATABASE_URL`, and `JWT_SECRET_KEY` live **exclusively on the backend**. Never expose them in `VITE_*` variables or commit `.env`.

---

## 2. Environment Variables

### Backend (from `.env.production.example`)
| Variable | Required | Notes |
|---|---|---|
| `ENVIRONMENT` | Yes | Set to `production` (disables `/docs`, `/redoc`, enables HSTS header). |
| `DEBUG` | Yes | Set to `false`. |
| `LOG_LEVEL` | No | Default `INFO`. |
| `TMDB_API_KEY` | Yes | Server-side TMDB key. Rotate if ever leaked in chat/repos. |
| `TMDB_BASE_URL` | Yes | `https://api.themoviedb.org/3` |
| `DATABASE_URL` | Yes | `postgresql+psycopg2://USER:PASS@HOST:5432/cineverse_ai?sslmode=require` |
| `JWT_SECRET_KEY` | Yes | ≥ 48 random bytes (`python -c "import secrets; print(secrets.token_urlsafe(48))"`). Persistent across restarts. |
| `JWT_ALGORITHM` | Yes | `HS256` |
| `JWT_ACCESS_TOKEN_EXPIRE_MINUTES` | No | Default `10080` (7 days). Consider shorter (e.g. `60`–`1440`) with refresh tokens for high-security launches. |
| `CORS_ORIGINS` | Yes | Comma-separated exact HTTPS frontend origins. Wildcard `*` is rejected automatically. |

### Frontend (from `frontend/.env.production.example`)
| Variable | Required | Notes |
|---|---|---|
| `VITE_API_BASE_URL` | Yes | Deployed FastAPI origin with no trailing slash (e.g., `https://api.cineverse.example`). |

---

## 3. PostgreSQL Hosting & Migrations
1. Provision a PostgreSQL 16 database with automated daily backups and TLS (`sslmode=require`).
2. Run migrations **once per release** before cutting traffic to new API containers:
   ```bash
   alembic upgrade head
   ```
3. Verify revision:
   ```bash
   alembic current
   ```
   Expected head revision for Phase 6: **`0002_performance_indexes`**.

---

## 4. FastAPI Hosting (`Dockerfile.api`)
Build & run on Render / Railway / Fly.io / AWS ECS:
```bash
docker build -f Dockerfile.api -t cineverse-api:latest .
docker run -d --name cineverse-api \
  --env-file .env.production \
  -p 8000:8000 \
  cineverse-api:latest
```
- Runs as non-root `appuser`.
- Use `--proxy-headers` (already configured) behind HTTPS load balancers.
- Legacy Streamlit files (`Dockerfile`, `render.yaml`, `app.py`) remain untouched.

---

## 5. Frontend Hosting
**Option A — Static Host (Vercel / Netlify / Cloudflare Pages):**
- Root directory: `frontend`
- Build command: `npm run build`
- Output directory: `dist`
- Set `VITE_API_BASE_URL` in platform environment settings.
- Configure SPA rewrite rule: `/* -> /index.html (200)`.

**Option B — Container (`frontend/Dockerfile`):**
```bash
docker build -f frontend/Dockerfile \
  --build-arg VITE_API_BASE_URL=https://api.your-cineverse-domain.com \
  -t cineverse-web:latest ./frontend
docker run -d -p 80:80 cineverse-web:latest
```

---

## 6. Health Checks & Monitoring
- **Liveness Probe:** `GET /api/health/live` → `200 {"status": "alive"}`
- **Readiness Probe:** `GET /api/health/ready` → `200` when PostgreSQL responds to `SELECT 1`, `503` otherwise
- **Full Diagnostics:** `GET /api/health` → reports `environment`, `databaseConnected`, `authEnabled`, `tmdbEnabled`, `jwtSecretConfigured`
- Logs emit structured `request_id`, `method`, `path`, `status`, and `duration_ms` with zero sensitive headers/secrets.

---

## 7. Deployment Sequence & Rollback
### Deploy
1. Back up PostgreSQL database.
2. Run `alembic upgrade head` against production DB.
3. Deploy new `cineverse-api` container/service; confirm `/api/health/ready` returns `200`.
4. Deploy new `cineverse-web` frontend build pointing to `VITE_API_BASE_URL`.
5. Smoke test: homepage load, `/api/health`, register/login, watchlist add/remove, rating save, `/api/discover`, logout.

### Rollback
1. Revert frontend deployment to previous immutable build.
2. Revert `cineverse-api` container to the previous image tag.
3. Only if a migration itself caused issues (and no incompatible writes exist):
   ```bash
   alembic downgrade -1
   ```
4. Re-verify `GET /api/health/ready` returns `200`.

---

## 8. Post-Launch Security Hardening Checklist
- Rotate `TMDB_API_KEY` if it was ever shared in chat logs or screenshots.
- Plan migration from `localStorage` Bearer JWT to `HttpOnly; Secure; SameSite=Lax` cookies with double-submit CSRF tokens to reduce XSS exposure.
- Add API rate limiting (e.g., `slowapi` or WAF/CDN rules) on `/api/auth/login`, `/api/auth/register`, and `/api/discover`.
- Set up periodic cleanup of expired rows in `revoked_tokens` (`DELETE FROM revoked_tokens WHERE expires_at < NOW()`).

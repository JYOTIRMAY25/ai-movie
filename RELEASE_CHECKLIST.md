# CineVerse AI — Phase 7 Final Release Checklist

Use this checklist before deploying CineVerse AI to a public production environment. **Do not deploy until every critical item is checked.**

---

## 1. Security Checklist
- [x] Passwords hashed with **Argon2id** (`argon2-cffi`); plain text never stored or returned.
- [x] Browser authentication uses **`HttpOnly`, `SameSite=Lax`, `Secure` (prod) cookies** — JWT removed from `localStorage`.
- [x] **Double-submit CSRF protection** (`cineverse_csrf` cookie + `X-CSRF-Token` header) enforced on cookie-authenticated `POST`/`PUT`/`PATCH`/`DELETE` requests.
- [x] Server-side logout revocation via PostgreSQL `revoked_tokens` table + automatic expired-token cleanup.
- [x] Sliding-window rate limiting enabled on `/api/auth/login` (`10/min`), `/api/auth/register` (`6/min`), and `/api/discover` (`25/min`).
- [x] Strict cross-user isolation (`user_id == current_user.id`) on Watchlist, Ratings/Reviews, Preferences, and Taste Profile.
- [x] Security headers (`X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`, `X-Request-ID`, HSTS in production).
- [x] `/docs`, `/redoc`, and `/openapi.json` disabled when `ENVIRONMENT=production`.
- [x] Wildcard `*` CORS rejected automatically.
- [x] `.env` verified gitignored and never tracked.
- [ ] **Action before launch:** Rotate `TMDB_API_KEY` (was shared during development chat).
- [ ] **Action before launch:** Set a unique ≥48-byte `JWT_SECRET_KEY` in production secrets manager.
- [ ] **Action before launch:** Place WAF/CDN rate limiting (Cloudflare / AWS WAF) in front of API for multi-worker deployments.

---

## 2. Production Environment Checklist
- [ ] `ENVIRONMENT=production`
- [ ] `DEBUG=false`
- [ ] `COOKIE_SECURE=true` (requires HTTPS!)
- [ ] `COOKIE_SAMESITE=lax` (use `none` **only** if frontend & API are on completely different registrable domains, with HTTPS!)
- [ ] `DATABASE_URL=postgresql+psycopg2://USER:PASS@HOST:5432/cineverse_ai?sslmode=require`
- [ ] `TMDB_API_KEY` rotated and set server-side only
- [ ] `CORS_ORIGINS` set to exact HTTPS frontend domain(s)
- [ ] `VITE_API_BASE_URL` set on frontend build pointing to deployed FastAPI URL (no trailing slash)

---

## 3. Database Backup & Recovery (PostgreSQL 16)
### Backup
```bash
# Compressed custom-format backup (recommended)
pg_dump -Fc --no-owner --no-acl "$DATABASE_URL" -f "cineverse_backup_$(date +%Y%m%d_%H%M%S).dump"

# Docker local backup
docker exec cineverse-postgres pg_dump -U postgres -Fc cineverse_ai > cineverse_backup.dump
```
### Verify Backup
```bash
pg_restore --list cineverse_backup.dump | head -n 20
```
### Restore / Recovery
```bash
# Restore into an existing empty database
pg_restore --clean --if-exists --no-owner --no-acl -d "$DATABASE_URL" cineverse_backup.dump

# Docker local restore
docker exec -i cineverse-postgres pg_restore -U postgres -d cineverse_ai --clean --if-exists < cineverse_backup.dump
```
### Scheduled Maintenance
- Daily automated PostgreSQL snapshots (retain 14–30 days) with quarterly restore drills.
- Weekly pruning of expired revocation records (also runs automatically on logout):
  ```sql
  DELETE FROM revoked_tokens WHERE expires_at < NOW();
  ```

---

## 4. Deployment & Rollback Steps
### Deploy
1. Take a fresh PostgreSQL backup (Section 3).
2. Run database migrations:
   ```bash
   alembic upgrade head
   alembic current  # expect: 0002_performance_indexes (head)
   ```
3. Build and deploy FastAPI backend (`Dockerfile.api`). Verify:
   - `GET /api/health/live` → `200 {"status": "alive"}`
   - `GET /api/health/ready` → `200 {"status": "ready", "databaseConnected": true}`
4. Build and deploy React frontend (`frontend/Dockerfile` or Vercel/Netlify/Cloudflare Pages) with `VITE_API_BASE_URL`.
5. Run post-deploy smoke test: Homepage, Explore, Bollywood, AI Discovery, Register → Login → Refresh (cookie persists!) → Watchlist add/remove → Rating save → Logout (cookie cleared & token revoked).

### Rollback
1. Revert frontend deployment to previous immutable build.
2. Revert FastAPI container to the previous image tag.
3. If needed, roll back the last schema migration:
   ```bash
   alembic downgrade -1
   ```
4. Re-verify `GET /api/health/ready` returns `200`.

---

## 5. Final Go/No-Go Checklist
- [ ] All automated tests passed against PostgreSQL 16 (Phase 4, 5, 6, and 7).
- [ ] `npm run build` and `oxlint` passed with 0 errors.
- [ ] Outbound TMDB connectivity confirmed **from production host** (returns real Bollywood, South Indian, Regional Indian, Hollywood, and International titles).
- [ ] Manual responsive visual QA completed on phone, tablet, and desktop in **both dark and light themes** across all 10 routes (`/`, `/explore`, `/bollywood`, `/movie/:id`, `/discover`, `/search`, `/watchlist`, `/login`, `/register`, `/profile`).
- [ ] `TMDB_API_KEY` rotated and `JWT_SECRET_KEY` unique to production.
- [ ] Explicit owner sign-off granted before public release.

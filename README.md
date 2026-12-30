# CineVerse AI

**Discover Stories. Find Your Cinema.**

CineVerse AI is a luxury, full-stack movie discovery and personalized recommendation platform spanning **Bollywood**, **South Indian** (Tamil, Telugu, Malayalam, Kannada), **Regional Indian** (Bengali, Marathi, Punjabi), **Hollywood**, and **International** cinema (Korean, Japanese, French, Spanish, and more).

> *Note: The original Streamlit prototype (`app.py`, `recommender.py`, `Dockerfile`, `render.yaml`) is preserved in the repository alongside the new CineVerse AI platform.*

---

## Features

- **React + TypeScript Editorial Frontend (`frontend/`):**
  - Luxury **Obsidian (`#10100F`) + Champagne Gold (`#C9A45C`) + Ivory (`#F5F1E8`)** visual identity with full **Dark & Light theme switching** (`Playfair Display` + `Inter`).
  - Complete responsive screens: Homepage, Explore Movies (live TMDB filters by industry, language, genre, release year, popularity & rating), Bollywood Cinema Hub, Movie Details, AI Discovery, Search Results, Watchlist, Login, Registration, and User Profile with Visual Taste Analytics.
  - Resilient `PosterImage` component with shimmer loading and branded fallback artwork.
  - SEO metadata, Open Graph & Twitter cards, `favicon.svg`, `robots.txt`, `sitemap.xml`, dynamic route titles, and React `ErrorBoundary`.
- **FastAPI Backend (`backend/`):**
  - Production-hardened FastAPI server with structured request logging (`X-Request-ID`), security headers, liveness/readiness probes (`/api/health/live`, `/api/health/ready`), graceful error handling, pagination, and rate limiting (`429` + `Retry-After`).
  - Lean Docker image ([Dockerfile.api](Dockerfile.api)) running as a non-root user.
- **PostgreSQL 16 + SQLAlchemy 2.0 + Alembic:**
  - Persistent relational schema (`users`, `watchlists`, `movie_ratings`, `user_preferences`, `revoked_tokens`) with foreign keys, unique constraints, rating range checks (`1–10`), and composite performance indexes (`0002_performance_indexes`).
- **TMDB Integration (`api_server.py`):**
  - Live TMDB catalog, search, details, cast portraits, regional cinema classification (strictly separating Bollywood `hi` from South Indian `ta`/`te`/`ml`/`kn` and Regional Indian `bn`/`mr`/`pa`), TTL caching, retry backoff, and a 45s timeout circuit breaker with real local catalog fallback (`movies.csv`).
- **Hybrid AI Recommendation Engine (`backend/hybrid_engine.py`):**
  - Weighted content-based hybrid scoring combining **scikit-learn TF-IDF + cosine similarity** (genres, overview, keywords, director, cast, language, industry), user preferences, ratings, watchlist/watched history, Bayesian TMDB quality, and a **10-mood taxonomy** (`Happy`, `Sad`, `Emotional`, `Romantic`, `Motivational`, `Suspenseful`, `Dark`, `Relaxing`, `Nostalgic`, `Mind-bending`).
  - Natural-language discovery parsing mood, genre, language, industry, release year/era, and `"similar to <title>"` requests.
  - Automatic watched-movie exclusion and transparent per-card score breakdowns & explanations.
- **Authentication & Personalization:**
  - **Argon2id** password hashing (`argon2-cffi`).
  - **JWT** authentication stored in **`HttpOnly`, `SameSite`, `Secure` (prod) cookies** with **double-submit CSRF protection** (`X-CSRF-Token`) and Bearer header compatibility for API clients.
  - Server-side logout revocation (`revoked_tokens`) with automatic expired-token cleanup.
  - Persistent Watchlists (collections, watched status, search, filters), **1–10 Ratings & Written Reviews**, and User Preferences powering personalized recommendations & Visual Taste Profile analytics.

---

## Local Setup

### Prerequisites
- Python **3.11+**
- Node.js **20+** & npm
- Docker Desktop (for local PostgreSQL 16)
- A TMDB API key ([themoviedb.org](https://www.themoviedb.org/settings/api))

### 1. Environment Configuration
Copy [.env.example](.env.example) to `.env` in the project root and fill in your secrets (**never commit `.env`**):
```powershell
Copy-Item .env.example .env
# Generate a strong JWT secret:
python -c "import secrets; print(secrets.token_urlsafe(48))"
```

### 2. Start PostgreSQL 16 & Run Migrations
```powershell
docker compose up -d postgres
python -m pip install -r requirements.api.txt
python -m alembic upgrade head
```

### 3. Run the FastAPI Backend
```powershell
python -m uvicorn backend.main:app --host 127.0.0.1 --port 8000 --reload
```
API health check: `http://127.0.0.1:8000/api/health` (OpenAPI docs at `/docs` in development).

### 4. Run the React Frontend
```powershell
cd frontend
npm install
npm run dev -- --host 127.0.0.1 --port 5173
```
Open `http://127.0.0.1:5173/` (Vite proxies `/api/*` directly to `:8000`).

### Production Build & Lint
```powershell
cd frontend
npm run build
npm run lint
```

---

## Deployment & Release Documentation
- [DEPLOYMENT.md](DEPLOYMENT.md) — Architecture, environment variables, Docker deployment, and rollback runbook.
- [RELEASE_CHECKLIST.md](RELEASE_CHECKLIST.md) — Security checklist, PostgreSQL backup/recovery (`pg_dump` / `pg_restore`), and Go/No-Go gate.
- [render.staging.yaml](render.staging.yaml) — Staging Blueprint for Render (FastAPI + Nginx + Managed PostgreSQL 16).
- [.env.production.example](.env.production.example) & [frontend/.env.production.example](frontend/.env.production.example) — Safe environment templates.

---

## Screenshots

> *Screenshots placeholder — add captured images here (Homepage Hero, Bollywood Hub, AI Discovery, Movie Details, Watchlist, Profile Taste Analytics, Dark & Light Themes, Mobile View).*

| Screen | Dark Theme | Light Theme |
|---|---|---|
| Homepage Hero | _TBD_ | _TBD_ |
| AI Discovery | _TBD_ | _TBD_ |
| Bollywood & Regional Hub | _TBD_ | _TBD_ |
| Profile & Taste Analytics | _TBD_ | _TBD_ |

---

## Project Structure

```text
├── backend/              # FastAPI app, SQLAlchemy models, Argon2/JWT/CSRF, rate limit, hybrid engine
├── alembic/              # PostgreSQL schema & performance index migrations
├── frontend/             # React 19 + TypeScript + Vite + Tailwind CSS v4 SPA
├── api_server.py         # TMDB live client, regional taxonomy, TF-IDF core & circuit breaker
├── movies.csv            # Verified real catalog backup (used only when TMDB times out)
├── Dockerfile.api        # Non-root production FastAPI Docker image
├── docker-compose.yml    # Local PostgreSQL 16 container
├── render.staging.yaml   # Render staging blueprint
├── DEPLOYMENT.md         # Production deployment & rollback guide
└── RELEASE_CHECKLIST.md  # Pre-launch security & backup checklist
```

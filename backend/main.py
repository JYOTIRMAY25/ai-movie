"""
CineVerse AI — Phase 4 FastAPI Backend Application.

Combines:
- Full PostgreSQL/SQLAlchemy ORM persistence (Users, Watchlists, MovieRatings,
  UserPreferences, RevokedTokens)
- Argon2id password hashing + JWT Bearer authentication with server-side logout revocation
- Strict account isolation on every protected route
- All existing Phase 3 live TMDB + Bollywood/South Indian/Regional/International +
  TF-IDF cosine recommendation endpoints, now personalized with UserPreferences!

Run:
    uvicorn backend.main:app --host 127.0.0.1 --port 8000 --reload
"""

from __future__ import annotations

import logging
import time
import urllib.error
import uuid
from datetime import datetime, timezone

from fastapi import Depends, FastAPI, HTTPException, Query, Request, Response, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from sqlalchemy import text
from sqlalchemy.exc import IntegrityError, SQLAlchemyError
from sqlalchemy.orm import Session

import api_server as tmdb_core
from backend import hybrid_engine
from backend.config import (
    AUTH_COOKIE_NAME,
    COOKIE_SAMESITE,
    COOKIE_SECURE,
    CORS_ORIGINS,
    CSRF_COOKIE_NAME,
    ENVIRONMENT,
    IS_PRODUCTION,
    JWT_CONFIGURED_SECRET,
    LOG_LEVEL,
    RATE_LIMIT_DISCOVER_PER_MIN,
    RATE_LIMIT_LOGIN_PER_MIN,
    RATE_LIMIT_REGISTER_PER_MIN,
)
from backend.rate_limit import enforce_rate_limit

logging.basicConfig(
    level=getattr(logging, LOG_LEVEL, logging.INFO),
    format="%(asctime)s | %(levelname)s | %(name)s | %(message)s",
)
logger = logging.getLogger("cineverse.api")
from backend.database import get_db
from backend.models import MovieRating, RevokedToken, User, UserPreference, Watchlist
from backend.schemas import (
    AuthResponse,
    DiscoverRequest,
    LoginRequest,
    PreferenceResponse,
    PreferencesUpdateRequest,
    RatingCreateRequest,
    RatingResponse,
    RatingUpdateRequest,
    RegisterRequest,
    UserResponse,
    WatchlistCreateRequest,
    WatchlistItemResponse,
    WatchlistUpdateRequest,
)
from backend.security import (
    cleanup_expired_revoked_tokens,
    clear_auth_cookies,
    create_access_token,
    decode_access_token,
    extract_token,
    get_current_user,
    get_optional_user,
    hash_password,
    set_auth_cookies,
    verify_password,
)

app = FastAPI(
    title="CineVerse AI API",
    version="6.0.0",
    description="Luxury AI movie discovery platform with TMDB integration, hybrid TF-IDF ranking, and PostgreSQL auth/persistence.",
    docs_url=None if IS_PRODUCTION else "/docs",
    redoc_url=None if IS_PRODUCTION else "/redoc",
    openapi_url=None if IS_PRODUCTION else "/openapi.json",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allow_headers=["Authorization", "Content-Type", "X-CSRF-Token"],
)


@app.middleware("http")
async def security_and_logging_middleware(request: Request, call_next):
    request_id = uuid.uuid4().hex[:12]
    start = time.perf_counter()
    try:
        response = await call_next(request)
    except Exception:
        logger.exception("Unhandled error request_id=%s %s %s", request_id, request.method, request.url.path)
        return JSONResponse(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            content={"detail": "Internal server error.", "request_id": request_id},
        )

    elapsed_ms = (time.perf_counter() - start) * 1000
    response.headers["X-Request-ID"] = request_id
    response.headers["X-Content-Type-Options"] = "nosniff"
    response.headers["X-Frame-Options"] = "DENY"
    response.headers["Referrer-Policy"] = "strict-origin-when-cross-origin"
    response.headers["Permissions-Policy"] = "camera=(), microphone=(), geolocation=()"
    if IS_PRODUCTION:
        response.headers["Strict-Transport-Security"] = "max-age=31536000; includeSubDomains"

    logger.info(
        "request_id=%s method=%s path=%s status=%d duration_ms=%.1f",
        request_id,
        request.method,
        request.url.path,
        response.status_code,
        elapsed_ms,
    )
    return response


@app.exception_handler(SQLAlchemyError)
async def sqlalchemy_exception_handler(request: Request, exc: SQLAlchemyError):
    logger.error("Database error on %s %s: %s", request.method, request.url.path, type(exc).__name__)
    return JSONResponse(
        status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
        content={"detail": "Database service temporarily unavailable. Please try again."},
    )

_bearer_raw = HTTPBearer(auto_error=False)


# ---------------------------------------------------------------------------
# Helpers
# ---------------------------------------------------------------------------
def _serialize_user(db: Session, user: User) -> UserResponse:
    watchlist_count = db.query(Watchlist).filter(Watchlist.user_id == user.id).count()
    ratings_count = db.query(MovieRating).filter(MovieRating.user_id == user.id).count()
    pref = db.query(UserPreference).filter(UserPreference.user_id == user.id).first()
    pref_out = (
        PreferenceResponse(
            preferred_languages=list(pref.preferred_languages or []),
            preferred_genres=list(pref.preferred_genres or []),
            preferred_industries=list(pref.preferred_industries or []),
            updated_at=pref.updated_at,
        )
        if pref
        else PreferenceResponse()
    )
    return UserResponse(
        id=user.id,
        name=user.name,
        email=user.email,
        is_active=user.is_active,
        created_at=user.created_at,
        watchlist_count=watchlist_count,
        ratings_count=ratings_count,
        preferences=pref_out,
    )


def _check_db_connected(db: Session) -> bool:
    try:
        db.execute(text("SELECT 1"))
        return True
    except SQLAlchemyError:
        return False


def _ensure_preferences(db: Session, user: User) -> UserPreference:
    pref = db.query(UserPreference).filter(UserPreference.user_id == user.id).first()
    if pref is None:
        pref = UserPreference(
            user_id=user.id,
            preferred_languages=[],
            preferred_genres=[],
            preferred_industries=[],
        )
        db.add(pref)
        db.commit()
        db.refresh(pref)
    return pref


# ---------------------------------------------------------------------------
# Health
# ---------------------------------------------------------------------------
@app.get("/api/health/live")
def health_live():
    return {"status": "alive", "environment": ENVIRONMENT}


@app.get("/api/health/ready")
def health_ready(db: Session = Depends(get_db)):
    if not _check_db_connected(db):
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Database is not ready.",
        )
    return {"status": "ready", "databaseConnected": True}


@app.get("/api/health")
def health(db: Session = Depends(get_db)):
    db_ok = _check_db_connected(db)
    return {
        "status": "ok" if db_ok else "degraded",
        "environment": ENVIRONMENT,
        "tmdbEnabled": tmdb_core.tmdb_enabled(),
        "databaseConnected": db_ok,
        "authEnabled": db_ok,
        "jwtSecretConfigured": JWT_CONFIGURED_SECRET,
        "recommenderEngine": "TMDB Live + TF-IDF Cosine Similarity" if tmdb_core.tmdb_enabled() else "Local TF-IDF",
        "industries": list(tmdb_core.INDUSTRY_LANG_MAP.keys()),
    }


# ---------------------------------------------------------------------------
# Authentication Endpoints (HttpOnly Cookie + CSRF + Bearer Back-Compat)
# ---------------------------------------------------------------------------
@app.post("/api/auth/register", response_model=AuthResponse, status_code=status.HTTP_201_CREATED)
def register(
    payload: RegisterRequest,
    request: Request,
    response: Response,
    db: Session = Depends(get_db),
):
    enforce_rate_limit(request, "register", RATE_LIMIT_REGISTER_PER_MIN)
    existing = db.query(User).filter(User.email == payload.email).first()
    if existing is not None:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="An account with this email address already exists.",
        )

    user = User(
        name=payload.name,
        email=payload.email,
        password_hash=hash_password(payload.password),
        is_active=True,
    )
    db.add(user)
    try:
        db.flush()
        db.add(
            UserPreference(
                user_id=user.id,
                preferred_languages=[],
                preferred_genres=[],
                preferred_industries=[],
            )
        )
        db.commit()
        db.refresh(user)
    except IntegrityError as exc:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="An account with this email address already exists.",
        ) from exc

    token, expires_in, _jti, _exp = create_access_token(user.id, user.email)
    set_auth_cookies(response, token, expires_in)
    return AuthResponse(
        access_token=token,
        expires_in=expires_in,
        user=_serialize_user(db, user),
    )


@app.post("/api/auth/login", response_model=AuthResponse)
def login(
    payload: LoginRequest,
    request: Request,
    response: Response,
    db: Session = Depends(get_db),
):
    enforce_rate_limit(request, "login", RATE_LIMIT_LOGIN_PER_MIN)
    user = db.query(User).filter(User.email == payload.email).first()
    if user is None or not user.is_active or not verify_password(payload.password, user.password_hash):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password.",
            headers={"WWW-Authenticate": "Bearer"},
        )

    token, expires_in, _jti, _exp = create_access_token(user.id, user.email)
    set_auth_cookies(response, token, expires_in)
    return AuthResponse(
        access_token=token,
        expires_in=expires_in,
        user=_serialize_user(db, user),
    )


@app.post("/api/auth/logout")
def logout(
    request: Request,
    response: Response,
    credentials: HTTPAuthorizationCredentials | None = Depends(_bearer_raw),
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    token, _source = extract_token(request, credentials)
    if token is not None:
        payload = decode_access_token(token)
        jti = str(payload["jti"])
        exp_ts = int(payload["exp"])
        expires_at = datetime.fromtimestamp(exp_ts, tz=timezone.utc)
        if db.query(RevokedToken).filter(RevokedToken.jti == jti).first() is None:
            db.add(RevokedToken(jti=jti, expires_at=expires_at))
            db.commit()
    # Keep revoked_tokens compact automatically
    cleanup_expired_revoked_tokens(db)
    clear_auth_cookies(response)
    return {"ok": True, "message": f"Signed out {user.email}. Token revoked."}


@app.get("/api/auth/me", response_model=UserResponse)
def get_me(
    request: Request,
    response: Response,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    # Ensure CSRF cookie stays present for browser cookie sessions
    if not request.cookies.get(CSRF_COOKIE_NAME) and request.cookies.get(AUTH_COOKIE_NAME):
        import secrets
        response.set_cookie(
            key=CSRF_COOKIE_NAME,
            value=secrets.token_urlsafe(32),
            httponly=False,
            secure=COOKIE_SECURE,
            samesite=COOKIE_SAMESITE,
            path="/",
        )
    return _serialize_user(db, user)


# ---------------------------------------------------------------------------
# Watchlist Endpoints (strictly user-isolated)
# ---------------------------------------------------------------------------
@app.get("/api/watchlist", response_model=list[WatchlistItemResponse])
def list_watchlist(
    q: str | None = Query(default=None, max_length=120),
    status_filter: str | None = Query(default=None, alias="status"),
    collection: str | None = Query(default=None),
    language: str | None = Query(default=None),
    industry: str | None = Query(default=None),
    limit: int = Query(default=100, ge=1, le=200),
    offset: int = Query(default=0, ge=0),
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    query = db.query(Watchlist).filter(Watchlist.user_id == user.id)
    if status_filter and status_filter != "all":
        query = query.filter(Watchlist.status == status_filter)
    if collection and collection != "All":
        query = query.filter(Watchlist.collection == collection)
    if language and language != "All":
        query = query.filter(Watchlist.original_language == language.lower())
    if industry and industry != "All":
        query = query.filter(Watchlist.industry == industry)

    items = query.order_by(Watchlist.added_at.desc()).offset(offset).limit(limit).all()
    if q and q.strip():
        needle = q.strip().lower()
        items = [
            item
            for item in items
            if needle in f"{item.movie_title} {item.language_label} {item.industry} {' '.join(item.genres or [])}".lower()
        ]
    return items


@app.post("/api/watchlist", response_model=WatchlistItemResponse, status_code=status.HTTP_201_CREATED)
def add_to_watchlist(
    payload: WatchlistCreateRequest,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    existing = (
        db.query(Watchlist)
        .filter(Watchlist.user_id == user.id, Watchlist.movie_id == payload.movie_id)
        .first()
    )
    if existing is not None:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Movie is already in your watchlist.",
        )

    item = Watchlist(
        user_id=user.id,
        movie_id=payload.movie_id,
        movie_title=payload.movie_title,
        poster_url=payload.poster_url,
        release_year=payload.release_year,
        tmdb_rating=payload.tmdb_rating,
        runtime=payload.runtime,
        original_language=payload.original_language.lower(),
        language_label=payload.language_label,
        industry=payload.industry,
        genres=payload.genres,
        collection=payload.collection,
        status=payload.status,
    )
    db.add(item)
    db.commit()
    db.refresh(item)
    return item


@app.patch("/api/watchlist/{movie_id}", response_model=WatchlistItemResponse)
def update_watchlist_item(
    movie_id: int,
    payload: WatchlistUpdateRequest,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    item = (
        db.query(Watchlist)
        .filter(Watchlist.user_id == user.id, Watchlist.movie_id == movie_id)
        .first()
    )
    if item is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Movie not found in your watchlist.")

    if payload.collection is not None:
        item.collection = payload.collection
    if payload.status is not None:
        item.status = payload.status
    db.commit()
    db.refresh(item)
    return item


@app.delete("/api/watchlist/{movie_id}", status_code=status.HTTP_200_OK)
def remove_from_watchlist(
    movie_id: int,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    item = (
        db.query(Watchlist)
        .filter(Watchlist.user_id == user.id, Watchlist.movie_id == movie_id)
        .first()
    )
    if item is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Movie not found in your watchlist.")
    db.delete(item)
    db.commit()
    return {"ok": True, "movie_id": movie_id}


# ---------------------------------------------------------------------------
# Ratings & Reviews Endpoints (1–10 scale, unique per user+movie)
# ---------------------------------------------------------------------------
@app.get("/api/ratings", response_model=list[RatingResponse])
def list_my_ratings(
    limit: int = Query(default=100, ge=1, le=200),
    offset: int = Query(default=0, ge=0),
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    return (
        db.query(MovieRating)
        .filter(MovieRating.user_id == user.id)
        .order_by(MovieRating.updated_at.desc())
        .offset(offset)
        .limit(limit)
        .all()
    )


@app.get("/api/ratings/{movie_id}", response_model=RatingResponse | None)
def get_my_rating(
    movie_id: int,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    return (
        db.query(MovieRating)
        .filter(MovieRating.user_id == user.id, MovieRating.movie_id == movie_id)
        .first()
    )


@app.post("/api/ratings/{movie_id}", response_model=RatingResponse, status_code=status.HTTP_201_CREATED)
def create_rating(
    movie_id: int,
    payload: RatingCreateRequest,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    existing = (
        db.query(MovieRating)
        .filter(MovieRating.user_id == user.id, MovieRating.movie_id == movie_id)
        .first()
    )
    if existing is not None:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="You have already rated this movie. Use PUT to update your rating or review.",
        )

    entry = MovieRating(
        user_id=user.id,
        movie_id=movie_id,
        movie_title=payload.movie_title,
        poster_url=payload.poster_url,
        rating=payload.rating,
        review_text=payload.review_text,
    )
    db.add(entry)
    db.commit()
    db.refresh(entry)
    return entry


@app.put("/api/ratings/{movie_id}", response_model=RatingResponse)
def update_rating(
    movie_id: int,
    payload: RatingUpdateRequest,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    entry = (
        db.query(MovieRating)
        .filter(MovieRating.user_id == user.id, MovieRating.movie_id == movie_id)
        .first()
    )
    if entry is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="No existing rating found for this movie.",
        )

    if payload.rating is not None:
        entry.rating = payload.rating
    entry.review_text = payload.review_text
    db.commit()
    db.refresh(entry)
    return entry


@app.delete("/api/ratings/{movie_id}")
def delete_rating(
    movie_id: int,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    entry = (
        db.query(MovieRating)
        .filter(MovieRating.user_id == user.id, MovieRating.movie_id == movie_id)
        .first()
    )
    if entry is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="No rating found for this movie.",
        )
    db.delete(entry)
    db.commit()
    return {"ok": True, "movie_id": movie_id}


# ---------------------------------------------------------------------------
# User Preferences Endpoints
# ---------------------------------------------------------------------------
@app.get("/api/preferences", response_model=PreferenceResponse)
def get_preferences(user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    pref = _ensure_preferences(db, user)
    return PreferenceResponse(
        preferred_languages=list(pref.preferred_languages or []),
        preferred_genres=list(pref.preferred_genres or []),
        preferred_industries=list(pref.preferred_industries or []),
        updated_at=pref.updated_at,
    )


@app.put("/api/preferences", response_model=PreferenceResponse)
def update_preferences(
    payload: PreferencesUpdateRequest,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    pref = _ensure_preferences(db, user)
    pref.preferred_languages = [x.strip().lower() for x in payload.preferred_languages if x.strip()]
    pref.preferred_genres = [x.strip() for x in payload.preferred_genres if x.strip()]
    pref.preferred_industries = [x.strip() for x in payload.preferred_industries if x.strip()]
    db.commit()
    db.refresh(pref)
    return PreferenceResponse(
        preferred_languages=list(pref.preferred_languages or []),
        preferred_genres=list(pref.preferred_genres or []),
        preferred_industries=list(pref.preferred_industries or []),
        updated_at=pref.updated_at,
    )


# ---------------------------------------------------------------------------
# Existing Phase 3 TMDB & Regional Cinema Endpoints (preserved intact)
# ---------------------------------------------------------------------------
@app.get("/api/home")
def get_home():
    return tmdb_core.build_home_payload()


@app.get("/api/bollywood")
def get_bollywood():
    return tmdb_core.build_bollywood_payload()


@app.get("/api/explore")
def get_explore(
    industry: str = "All",
    language: str = "All",
    genre: str = "All",
    year: str = "All",
    minRating: float = 0.0,
    sort: str = "popularity-desc",
    collection: str = "",
    q: str = "",
    page: int = 1,
):
    qs = {
        "industry": [industry],
        "language": [language],
        "genre": [genre],
        "year": [year],
        "minRating": [str(minRating)],
        "sort": [sort],
        "collection": [collection],
        "q": [q],
        "page": [str(page)],
    }
    return tmdb_core.build_explore_payload(qs)


@app.get("/api/movies")
def get_movies():
    payload = tmdb_core.build_home_payload()
    return {"movies": payload["movies"], "source": "live-api"}


@app.get("/api/movies/{movie_id}/similar")
def get_similar_movies(movie_id: int, top_n: int = Query(default=6, ge=1, le=18)):
    try:
        data = tmdb_core.tmdb_get(f"/movie/{movie_id}", {"append_to_response": "recommendations,similar,keywords"})
        recs_raw = (data.get("recommendations") or {}).get("results") or (data.get("similar") or {}).get("results") or []
        movies = tmdb_core.dedupe_movies([tmdb_core.normalize_tmdb_movie(x) for x in recs_raw], min_votes=10)[:top_n]
        base_genres = {g["name"] for g in data.get("genres", [])}
        results = []
        for i, m in enumerate(movies):
            shared = [g for g in m["genres"] if g in base_genres]
            pct = max(62.0, round(94.0 - i * 4.2 + (len(shared) * 1.5), 1))
            results.append({
                **m,
                "matchPercentage": min(98.0, pct),
                "commonTerms": [g.lower() for g in shared[:3]],
                "explanation": (
                    f"TMDB recommendation ({m['languageLabel']}) sharing {', '.join(shared[:2])} DNA."
                    if shared
                    else f"Recommended {m['languageLabel']} film via TMDB similarity."
                ),
                "source": "live-api",
            })
        return {"results": results, "source": "live-api"}
    except urllib.error.HTTPError as exc:
        raise HTTPException(status_code=exc.code, detail=f"TMDB HTTP {exc.code}: {exc.reason}") from exc


@app.get("/api/movies/{movie_id}")
def get_movie_detail(movie_id: int):
    try:
        raw = tmdb_core.tmdb_get(f"/movie/{movie_id}", {"append_to_response": "credits,keywords"})
        return {"movie": tmdb_core.normalize_tmdb_movie(raw, detailed=True), "source": "live-api"}
    except urllib.error.HTTPError as exc:
        raise HTTPException(status_code=exc.code, detail=f"TMDB HTTP {exc.code}: {exc.reason}") from exc


@app.get("/api/search")
def search_movies(q: str = ""):
    trimmed = q.strip()
    if not trimmed:
        return {"results": [], "source": "live-api"}
    raw = tmdb_core.tmdb_get("/search/movie", {"query": trimmed, "include_adult": "false", "page": 1}).get("results", [])
    results = tmdb_core.dedupe_movies([tmdb_core.normalize_tmdb_movie(x) for x in raw], min_votes=0, require_poster=False)
    return {"results": results, "source": "live-api"}


# ---------------------------------------------------------------------------
# Phase 5: Personalized Hybrid Recommendation, Mood & Taste Profile Endpoints
# ---------------------------------------------------------------------------
@app.get("/api/recommendations/moods")
def list_moods():
    return {
        "moods": [
            {"key": k, "label": v["label"], "description": v["description"]}
            for k, v in hybrid_engine.MOOD_TAXONOMY.items()
        ]
    }


@app.get("/api/recommendations/home")
def personalized_home(
    top_n: int = Query(default=10, ge=3, le=20),
    user: User | None = Depends(get_optional_user),
    db: Session = Depends(get_db),
):
    return hybrid_engine.get_personalized_home(db, user, top_n=top_n)


@app.get("/api/recommendations/because-you-watched")
def because_you_watched(
    top_n: int = Query(default=10, ge=1, le=20),
    user: User | None = Depends(get_optional_user),
    db: Session = Depends(get_db),
):
    data = hybrid_engine.get_personalized_home(db, user, top_n=top_n)
    return {
        "personalized": data["personalized"],
        "tmdbFallback": data["tmdbFallback"],
        **data["becauseYouWatched"],
    }


@app.get("/api/recommendations/by-ratings")
def recommendations_by_ratings(
    top_n: int = Query(default=10, ge=1, le=20),
    user: User | None = Depends(get_optional_user),
    db: Session = Depends(get_db),
):
    data = hybrid_engine.get_personalized_home(db, user, top_n=top_n)
    return {
        "personalized": data["personalized"],
        "tmdbFallback": data["tmdbFallback"],
        **data["basedOnYourRatings"],
    }


@app.get("/api/recommendations/mood/{mood}")
def mood_recommendations(
    mood: str,
    top_n: int = Query(default=12, ge=1, le=24),
    user: User | None = Depends(get_optional_user),
    db: Session = Depends(get_db),
):
    return hybrid_engine.get_mood_recommendations(db, user, mood, top_n=top_n)


@app.get("/api/recommendations/similar/{movie_id}")
def similar_hybrid_recommendations(
    movie_id: int,
    top_n: int = Query(default=6, ge=1, le=18),
    user: User | None = Depends(get_optional_user),
    db: Session = Depends(get_db),
):
    return hybrid_engine.get_similar_hybrid(db, user, movie_id, top_n=top_n)


@app.get("/api/profile/taste")
def get_visual_taste_profile(
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    return hybrid_engine.compute_visual_taste_profile(db, user)


@app.post("/api/discover")
def discover_movies(
    payload: DiscoverRequest,
    request: Request,
    user: User | None = Depends(get_optional_user),
    db: Session = Depends(get_db),
):
    enforce_rate_limit(request, "discover", RATE_LIMIT_DISCOVER_PER_MIN)
    return hybrid_engine.hybrid_discover_v2(
        db=db,
        user=user,
        query=payload.query,
        mood=payload.mood,
        genre=payload.genre,
        language=payload.language,
        industry=payload.industry,
        min_rating=payload.minRating,
        top_n=payload.topN,
    )

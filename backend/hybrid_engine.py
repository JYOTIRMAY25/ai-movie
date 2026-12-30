"""
CineVerse AI — Phase 5 Hybrid Recommendation Engine.

Transparently combines weighted content-based similarity (scikit-learn TF-IDF
+ cosine similarity over genres, overview, keywords, director, cast, language,
and cinema industry) with PostgreSQL user signals (explicit preferences,
personal ratings, watchlist, and watched history) plus Bayesian TMDB quality
and mood alignment.

No paid AI APIs. No fabricated movies or fake personalized data.
Note: This implements deterministic hybrid similarity & preference scoring,
NOT a trained deep-learning / collaborative-filtering ML model.
"""

from __future__ import annotations

import csv
import math
import re
import time
from collections import Counter
from dataclasses import dataclass, field
from pathlib import Path
from typing import Any

from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity
from sqlalchemy.orm import Session

import api_server as tmdb_core
from backend.models import MovieRating, User, UserPreference, Watchlist

# ---------------------------------------------------------------------------
# Phase 5: Required 10-Mood Taxonomy
# ---------------------------------------------------------------------------
MOOD_TAXONOMY: dict[str, dict[str, Any]] = {
    "Happy": {
        "label": "Happy",
        "description": "Uplifting, joyful, and feel-good stories.",
        "keywords": ["happy", "joy", "comedy", "fun", "laugh", "friendship", "heartwarming", "cheerful", "feel-good", "celebration", "smile", "humor"],
        "genre_ids": [35, 10751, 16],
        "genres": ["Comedy", "Family", "Animation", "Adventure"],
    },
    "Sad": {
        "label": "Sad",
        "description": "Poignant dramas exploring grief, loss, and longing.",
        "keywords": ["sad", "grief", "loss", "tragedy", "lonely", "loneliness", "death", "heartbreak", "mourning", "melancholy", "tearjerker", "goodbye"],
        "genre_ids": [18],
        "genres": ["Drama"],
    },
    "Emotional": {
        "label": "Emotional",
        "description": "Deeply moving human bonds, sacrifice, and redemption.",
        "keywords": ["emotional", "family", "love", "hope", "sacrifice", "redemption", "father", "mother", "humanity", "bond", "tear", "inspiring", "friendship"],
        "genre_ids": [18, 10749],
        "genres": ["Drama", "Romance"],
    },
    "Romantic": {
        "label": "Romantic",
        "description": "Love stories, yearning, and timeless chemistry.",
        "keywords": ["romantic", "romance", "love", "lover", "heart", "passion", "marriage", "wedding", "affair", "couple", "forbidden", "destiny"],
        "genre_ids": [10749, 18],
        "genres": ["Romance", "Drama"],
    },
    "Motivational": {
        "label": "Motivational",
        "description": "Triumph, perseverance, ambition, and inspiring journeys.",
        "keywords": ["motivational", "inspiring", "triumph", "ambition", "greatness", "dream", "overcome", "underdog", "champion", "courage", "hope", "survival", "perseverance", "genius"],
        "genre_ids": [18, 36, 12],
        "genres": ["Drama", "History", "Music", "Adventure"],
    },
    "Suspenseful": {
        "label": "Suspenseful",
        "description": "High-stakes tension, chases, and nail-biting twists.",
        "keywords": ["suspense", "suspenseful", "thriller", "tension", "chase", "heist", "spy", "hunt", "escape", "hostage", "investigation", "murder", "mystery", "danger", "survival"],
        "genre_ids": [53, 9648, 80],
        "genres": ["Thriller", "Mystery", "Crime"],
    },
    "Dark": {
        "label": "Dark",
        "description": "Gritty noir, moral shadows, crime, and vengeance.",
        "keywords": ["dark", "gritty", "noir", "crime", "corruption", "mafia", "revenge", "villain", "anarchy", "brutal", "horror", "killer", "blood", "sinister", "obsessive"],
        "genre_ids": [80, 53, 27],
        "genres": ["Crime", "Thriller", "Horror"],
    },
    "Relaxing": {
        "label": "Relaxing",
        "description": "Gentle pacing, warmth, wonder, and comforting escapes.",
        "keywords": ["relaxing", "gentle", "calm", "peaceful", "slice of life", "nature", "magic", "whimsical", "comfort", "cozy", "journey", "music", "beauty", "animated"],
        "genre_ids": [16, 10751, 35, 14],
        "genres": ["Animation", "Family", "Comedy", "Fantasy"],
    },
    "Nostalgic": {
        "label": "Nostalgic",
        "description": "Classic cinema, memory, coming-of-age, and timeless eras.",
        "keywords": ["nostalgic", "nostalgia", "classic", "childhood", "memory", "youth", "vintage", "retro", "history", "period", "school", "college", "decades", "past"],
        "genre_ids": [18, 36, 10749],
        "genres": ["Drama", "History", "Romance"],
    },
    "Mind-bending": {
        "label": "Mind-bending",
        "description": "Surreal puzzles, time paradoxes, dreams, and reality twists.",
        "keywords": ["mind-bending", "mind bending", "dream", "time", "quantum", "simulation", "multiverse", "twist", "illusion", "consciousness", "memory", "reality", "paradox", "artificial intelligence", "non-linear"],
        "genre_ids": [878, 9648, 53],
        "genres": ["Science Fiction", "Mystery", "Thriller"],
    },
}

# Hybrid scoring weights (sum = 1.00)
WEIGHTS = {
    "tfidf": 0.38,
    "genre": 0.18,
    "language": 0.14,
    "industry": 0.10,
    "quality": 0.12,
    "mood": 0.08,
}

# Cache for local real catalog + candidate pool so TMDB timeouts never break recommendations
_BASE_DIR = Path(__file__).resolve().parent.parent
_LOCAL_CATALOG_CACHE: list[dict[str, Any]] | None = None
_TMDB_POOL_CACHE: tuple[float, list[dict[str, Any]]] | None = None
_POOL_TTL = 600  # 10 min

KNOWN_MULTI_GENRES = ["Science Fiction"]


def _parse_genres_csv(raw: str) -> list[str]:
    res: list[str] = []
    s = str(raw or "").strip()
    for multi in KNOWN_MULTI_GENRES:
        if multi in s:
            res.append(multi)
            s = s.replace(multi, " ")
    for tok in s.split():
        if tok and tok not in res:
            res.append(tok)
    return res


def load_real_local_catalog() -> list[dict[str, Any]]:
    """
    Loads the project's real movies.csv dataset (38 verified films) as a
    reliable non-fabricated fallback when external TMDB requests time out.
    """
    global _LOCAL_CATALOG_CACHE
    if _LOCAL_CATALOG_CACHE is not None:
        return _LOCAL_CATALOG_CACHE

    csv_path = _BASE_DIR / "movies.csv"
    items: list[dict[str, Any]] = []
    if csv_path.exists():
        with csv_path.open(encoding="utf-8") as f:
            reader = csv.DictReader(f)
            for row in reader:
                title = str(row.get("title", "")).strip()
                mid = int(row.get("id") or 0)
                if title == "Gladiator" and mid == 155:
                    mid = 98
                genres = _parse_genres_csv(row.get("genres", ""))
                rel = str(row.get("release_date") or "")
                year = int(rel[:4]) if len(rel) >= 4 and rel[:4].isdigit() else 0
                overview = str(row.get("overview") or "").strip()
                keywords = str(row.get("keywords") or "").strip()
                cast_raw = str(row.get("cast") or "").strip()
                vote_avg = float(row.get("vote_average") or 0.0)
                vote_cnt = int(row.get("vote_count") or 0)
                corpus = f"{title} {' '.join(genres)} {overview} {keywords} {cast_raw}".lower()
                matched_moods = [
                    m for m, meta in MOOD_TAXONOMY.items()
                    if any(kw in corpus for kw in meta["keywords"])
                ] or ["Emotional"]

                raw_poster = str(row.get("poster_url") or "").strip()
                valid_poster = (
                    raw_poster
                    if raw_poster.startswith(("https://", "http://"))
                    and not raw_poster.endswith(("/null", "/undefined"))
                    else ""
                )
                items.append({
                    "id": mid,
                    "title": title,
                    "originalTitle": title,
                    "originalLanguage": "en",
                    "languageLabel": "English",
                    "industry": "Hollywood",
                    "originCountries": ["US"],
                    "tagline": "",
                    "genres": genres or ["Drama"],
                    "overview": overview,
                    "keywords": keywords,
                    "cast": [c.strip() for c in cast_raw.split(",") if c.strip()],
                    "director": "",
                    "rating": round(vote_avg, 1),
                    "voteCount": vote_cnt,
                    "popularity": round(vote_cnt / 500.0, 2),
                    "releaseDate": rel,
                    "year": year,
                    "runtime": 0,
                    "posterUrl": valid_poster,
                    "backdropUrl": "/assets/hero-interstellar.jpg",
                    "isHiddenGem": vote_avg >= 7.5 and vote_cnt <= 16500,
                    "moods": matched_moods,
                    "isFixture": False,
                    "source": "local-catalog",
                })

    _LOCAL_CATALOG_CACHE = items
    return items


# ---------------------------------------------------------------------------
# User Taste Profile (computed strictly from PostgreSQL for one user_id)
# ---------------------------------------------------------------------------
@dataclass
class UserSignalProfile:
    user_id: int | None = None
    is_authenticated: bool = False
    is_cold_start: bool = True
    preferred_languages: list[str] = field(default_factory=list)
    preferred_genres: list[str] = field(default_factory=list)
    preferred_industries: list[str] = field(default_factory=list)
    genre_weights: dict[str, float] = field(default_factory=dict)
    language_weights: dict[str, float] = field(default_factory=dict)
    industry_weights: dict[str, float] = field(default_factory=dict)
    watched_ids: set[int] = field(default_factory=set)
    saved_ids: set[int] = field(default_factory=set)
    rated_ids: set[int] = field(default_factory=set)
    disliked_ids: set[int] = field(default_factory=set)
    seed_texts: list[str] = field(default_factory=list)
    recent_watched: list[dict[str, Any]] = field(default_factory=list)
    top_rated: list[dict[str, Any]] = field(default_factory=list)
    average_rating: float | None = None
    rated_count: int = 0
    watched_count: int = 0
    watchlist_count: int = 0


def build_user_signal_profile(db: Session, user: User | None) -> UserSignalProfile:
    if user is None:
        return UserSignalProfile()

    pref = db.query(UserPreference).filter(UserPreference.user_id == user.id).first()
    wl_items = (
        db.query(Watchlist)
        .filter(Watchlist.user_id == user.id)
        .order_by(Watchlist.added_at.desc())
        .all()
    )
    ratings = (
        db.query(MovieRating)
        .filter(MovieRating.user_id == user.id)
        .order_by(MovieRating.updated_at.desc())
        .all()
    )

    genre_counter: Counter[str] = Counter()
    lang_counter: Counter[str] = Counter()
    industry_counter: Counter[str] = Counter()

    pref_langs = [l.lower() for l in (pref.preferred_languages or [])] if pref else []
    pref_genres = list(pref.preferred_genres or []) if pref else []
    pref_industries = list(pref.preferred_industries or []) if pref else []

    for l in pref_langs:
        lang_counter[l] += 3.0
    for g in pref_genres:
        genre_counter[g] += 3.0
    for ind in pref_industries:
        industry_counter[ind] += 3.0

    watched_ids: set[int] = set()
    saved_ids: set[int] = set()
    rated_ids: set[int] = set()
    disliked_ids: set[int] = set()
    seed_texts: list[str] = []
    recent_watched: list[dict[str, Any]] = []
    top_rated: list[dict[str, Any]] = []

    wl_by_movie = {item.movie_id: item for item in wl_items}

    for item in wl_items:
        saved_ids.add(item.movie_id)
        is_watched = item.status == "watched"
        weight = 2.0 if is_watched else 1.2
        if is_watched:
            watched_ids.add(item.movie_id)
            recent_watched.append({
                "movie_id": item.movie_id,
                "movie_title": item.movie_title,
                "original_language": item.original_language,
                "language_label": item.language_label,
                "industry": item.industry,
                "genres": list(item.genres or []),
            })
        for g in (item.genres or []):
            genre_counter[g] += weight
        if item.original_language:
            lang_counter[item.original_language.lower()] += weight
        if item.industry:
            industry_counter[item.industry] += weight
        seed_texts.append(
            f"{item.movie_title} {' '.join(item.genres or [])} {item.language_label} {item.industry}"
        )

    for r in ratings:
        rated_ids.add(r.movie_id)
        wl_ref = wl_by_movie.get(r.movie_id)
        if r.rating >= 7:
            boost = (r.rating - 5) * 0.9  # 7->1.8, 8->2.7, 9->3.6, 10->4.5
            top_rated.append({
                "movie_id": r.movie_id,
                "movie_title": r.movie_title,
                "rating": r.rating,
                "original_language": wl_ref.original_language if wl_ref else "",
                "industry": wl_ref.industry if wl_ref else "",
                "genres": list(wl_ref.genres or []) if wl_ref else [],
            })
            if wl_ref:
                for g in (wl_ref.genres or []):
                    genre_counter[g] += boost
                if wl_ref.original_language:
                    lang_counter[wl_ref.original_language.lower()] += boost
                if wl_ref.industry:
                    industry_counter[wl_ref.industry] += boost
            seed_texts.append(f"{r.movie_title} {r.review_text or ''}")
        elif r.rating <= 4:
            disliked_ids.add(r.movie_id)

    top_rated.sort(key=lambda x: x["rating"], reverse=True)

    avg_rating = (
        round(sum(r.rating for r in ratings) / len(ratings), 2)
        if ratings
        else None
    )

    def _normalize(c: Counter[str]) -> dict[str, float]:
        if not c:
            return {}
        mx = max(c.values())
        return {k: round(v / mx, 4) for k, v in c.most_common()}

    is_cold = not (pref_langs or pref_genres or pref_industries or wl_items or ratings)

    return UserSignalProfile(
        user_id=user.id,
        is_authenticated=True,
        is_cold_start=is_cold,
        preferred_languages=pref_langs,
        preferred_genres=pref_genres,
        preferred_industries=pref_industries,
        genre_weights=_normalize(genre_counter),
        language_weights=_normalize(lang_counter),
        industry_weights=_normalize(industry_counter),
        watched_ids=watched_ids,
        saved_ids=saved_ids,
        rated_ids=rated_ids,
        disliked_ids=disliked_ids,
        seed_texts=seed_texts,
        recent_watched=recent_watched,
        top_rated=top_rated,
        average_rating=avg_rating,
        rated_count=len(ratings),
        watched_count=len(watched_ids),
        watchlist_count=len(wl_items),
    )


def compute_visual_taste_profile(db: Session, user: User) -> dict[str, Any]:
    """Computes genuine visual taste analytics strictly from PostgreSQL."""
    profile = build_user_signal_profile(db, user)
    ratings = db.query(MovieRating).filter(MovieRating.user_id == user.id).all()

    def _rank_list(weights: dict[str, float], label_fn=None) -> list[dict[str, Any]]:
        if not weights:
            return []
        total = sum(weights.values()) or 1.0
        items = []
        for key, score in sorted(weights.items(), key=lambda kv: kv[1], reverse=True)[:8]:
            items.append({
                "key": key,
                "label": label_fn(key) if label_fn else key,
                "score": round(score * 100),
                "share": round((score / total) * 100, 1),
            })
        return items

    dist_counter: Counter[int] = Counter(r.rating for r in ratings)
    rating_distribution = [{"score": s, "count": dist_counter.get(s, 0)} for s in range(1, 11)]

    return {
        "isColdStart": profile.is_cold_start,
        "averageRating": profile.average_rating,
        "ratedCount": profile.rated_count,
        "watchedCount": profile.watched_count,
        "watchlistCount": profile.watchlist_count,
        "favouriteGenres": _rank_list(profile.genre_weights),
        "favouriteLanguages": _rank_list(profile.language_weights, tmdb_core.get_language_label),
        "favouriteIndustries": _rank_list(profile.industry_weights),
        "ratingDistribution": rating_distribution,
    }


# ---------------------------------------------------------------------------
# Candidate Pool Fetching (Live TMDB + Graceful Local Catalog Fallback)
# ---------------------------------------------------------------------------
def get_candidate_pool(extra_languages: list[str] | None = None, force_local_fallback: bool = False) -> tuple[list[dict[str, Any]], bool]:
    """
    Returns (movies, tmdb_fallback_used).
    Uses a 10-min cache across diverse Bollywood, South Indian, Regional Indian,
    Hollywood, and International TMDB movies. Gracefully falls back to movies.csv
    if TMDB times out or is unreachable.
    """
    global _TMDB_POOL_CACHE
    now = time.time()

    if force_local_fallback or not tmdb_core.tmdb_enabled():
        return load_real_local_catalog(), True

    if _TMDB_POOL_CACHE and _TMDB_POOL_CACHE[0] > now and not extra_languages:
        return _TMDB_POOL_CACHE[1], False

    pool: list[dict[str, Any]] = []
    try:
        # Lightweight fast probe first so outages fail fast instead of hanging 40s
        trending = tmdb_core.tmdb_get("/trending/movie/week", {"page": 1}, ttl=_POOL_TTL).get("results", [])
        pool.extend([tmdb_core.normalize_tmdb_movie(x) for x in trending[:18]])

        for lang, min_v in [("hi", 40), ("ta", 30), ("te", 30), ("ml", 25), ("kn", 15), ("bn", 15), ("ko", 180), ("ja", 200)]:
            pool.extend(tmdb_core.fetch_language_collection(lang, "vote_count.desc", min_votes=min_v, limit=8))

        if extra_languages:
            for lang in extra_languages:
                if lang not in {"hi", "ta", "te", "ml", "kn", "bn", "ko", "ja"}:
                    pool.extend(tmdb_core.fetch_language_collection(lang, "popularity.desc", min_votes=10, limit=12))

        pool = tmdb_core.dedupe_movies(pool, min_votes=8, require_poster=True)
    except Exception as exc:
        print(f"[HYBRID] TMDB pool unreachable, using local real catalog fallback: {exc}", flush=True)
        pool = []

    if len(pool) >= 12:
        if not extra_languages:
            _TMDB_POOL_CACHE = (now + _POOL_TTL, pool)
        return pool, False

    # Graceful non-fabricated fallback to real movies.csv
    return load_real_local_catalog(), True


# ---------------------------------------------------------------------------
# Hybrid Scoring Core (Weighted TF-IDF + User Signals + Quality + Mood)
# ---------------------------------------------------------------------------
def _bayesian_quality(rating: float, votes: int, m: float = 300.0, c: float = 6.6) -> float:
    if votes <= 0 and rating <= 0:
        return 0.5
    weighted = (votes / (votes + m)) * rating + (m / (votes + m)) * c
    return max(0.0, min(1.0, (weighted - 4.5) / 4.5))


def _feature_text(movie: dict[str, Any]) -> str:
    genres_rep = " ".join(movie.get("genres") or [])
    director = str(movie.get("director") or "")
    cast = " ".join((movie.get("cast") or [])[:8])
    return (
        f"{movie.get('title', '')} "
        f"{genres_rep} {genres_rep} "
        f"{movie.get('languageLabel', '')} {movie.get('industry', '')} "
        f"{director} {director} {cast} "
        f"{movie.get('overview', '')} {movie.get('keywords', '')}"
    )


def _rank_hybrid(
    candidates: list[dict[str, Any]],
    profile: UserSignalProfile,
    query_text: str = "",
    mood: str = "All",
    exclude_ids: set[int] | None = None,
    seed_movie: dict[str, Any] | None = None,
    top_n: int = 12,
    hidden_gem_mode: bool = False,
) -> list[dict[str, Any]]:
    excluded = set(exclude_ids or set())
    if profile.is_authenticated:
        excluded |= profile.watched_ids
        excluded |= profile.disliked_ids
    if seed_movie:
        excluded.add(int(seed_movie["id"]))

    pool = [m for m in candidates if int(m["id"]) not in excluded]
    if hidden_gem_mode:
        gems = [m for m in pool if m.get("isHiddenGem") or (m.get("rating", 0) >= 7.5 and m.get("voteCount", 0) <= 10000)]
        if len(gems) >= 4:
            pool = gems

    if not pool:
        return []

    # Build reference text combining explicit query / seed movie / user history
    ref_parts: list[str] = []
    if query_text.strip():
        ref_parts.append(query_text.strip())
    if mood and mood in MOOD_TAXONOMY:
        ref_parts.append(" ".join(MOOD_TAXONOMY[mood]["keywords"][:8]))
    if seed_movie:
        ref_parts.append(_feature_text(seed_movie))
    if not seed_movie and not query_text.strip() and profile.seed_texts:
        ref_parts.extend(profile.seed_texts[:8])
    ref_text = " ".join(ref_parts).strip()

    docs = [_feature_text(m) for m in pool]
    vec = TfidfVectorizer(max_features=4500, stop_words="english", ngram_range=(1, 2))
    if ref_text:
        mat = vec.fit_transform([ref_text] + docs)
        sims = cosine_similarity(mat[0:1], mat[1:])[0]
        feat = vec.get_feature_names_out()
        ref_arr = mat[0].toarray()[0]
    else:
        mat = None
        sims = [0.0] * len(pool)
        feat = []
        ref_arr = None

    mood_meta = MOOD_TAXONOMY.get(mood) if mood and mood != "All" else None
    ranked: list[tuple[float, dict[str, Any]]] = []

    for idx, m in enumerate(pool):
        # 1) TF-IDF similarity [0..1]
        raw_sim = float(sims[idx])
        tfidf_score = min(1.0, raw_sim * 2.4) if ref_text else 0.0

        # 2) Genre affinity [0..1]
        m_genres = list(m.get("genres") or [])
        if seed_movie:
            sg = set(seed_movie.get("genres") or [])
            genre_score = len([g for g in m_genres if g in sg]) / max(1, len(sg))
        elif profile.genre_weights:
            matched_w = [profile.genre_weights.get(g, 0.0) for g in m_genres]
            genre_score = max(matched_w) * 0.7 + (sum(matched_w) / max(1, len(m_genres))) * 0.3
        else:
            genre_score = 0.35

        # 3) Language affinity [0..1]
        lang = str(m.get("originalLanguage") or "").lower()
        if profile.language_weights:
            lang_score = profile.language_weights.get(lang, 0.0)
        elif seed_movie:
            lang_score = 1.0 if lang == str(seed_movie.get("originalLanguage") or "").lower() else 0.25
        else:
            lang_score = 0.4

        # 4) Industry affinity [0..1]
        ind = str(m.get("industry") or "")
        if profile.industry_weights:
            ind_score = profile.industry_weights.get(ind, 0.0)
        elif seed_movie:
            ind_score = 1.0 if ind == str(seed_movie.get("industry") or "") else 0.3
        else:
            ind_score = 0.4

        # 5) Bayesian TMDB quality [0..1]
        quality_score = _bayesian_quality(float(m.get("rating") or 0), int(m.get("voteCount") or 0))

        # 6) Mood alignment [0..1]
        if mood_meta:
            corpus_l = f"{m.get('title','')} {m.get('overview','')} {m.get('keywords','')} {' '.join(m_genres)}".lower()
            kw_hits = sum(1 for kw in mood_meta["keywords"] if kw in corpus_l)
            g_hit = 1 if any(g in mood_meta["genres"] for g in m_genres) else 0
            mood_score = min(1.0, kw_hits * 0.28 + g_hit * 0.42)
        else:
            mood_score = 0.5

        total = (
            WEIGHTS["tfidf"] * tfidf_score
            + WEIGHTS["genre"] * genre_score
            + WEIGHTS["language"] * lang_score
            + WEIGHTS["industry"] * ind_score
            + WEIGHTS["quality"] * quality_score
            + WEIGHTS["mood"] * mood_score
        )
        # Mild boost for cold-start acclaimed diversity
        if hidden_gem_mode and int(m.get("voteCount") or 0) <= 6500:
            total += 0.05

        common_terms: list[str] = []
        if mat is not None and ref_arr is not None:
            row_arr = mat[idx + 1].toarray()[0]
            w = ref_arr * row_arr
            top_i = w.argsort()[::-1][:4]
            common_terms = [str(feat[i]) for i in top_i if w[i] > 0]

        # Build honest, specific explanation citing REAL signals
        reasons: list[str] = []
        if seed_movie:
            shared_g = [g for g in m_genres if g in (seed_movie.get("genres") or [])]
            reasons.append(f"similar to {seed_movie['title']}" + (f" ({', '.join(shared_g[:2])})" if shared_g else ""))
        if mood_meta and mood_score >= 0.4:
            reasons.append(f"fits {mood} mood")
        if profile.is_authenticated and not profile.is_cold_start:
            top_g = [g for g in m_genres if profile.genre_weights.get(g, 0) >= 0.5]
            if top_g:
                reasons.append(f"matches your love for {', '.join(top_g[:2])}")
            if lang_score >= 0.5:
                reasons.append(f"in your preferred {m.get('languageLabel', lang.upper())} cinema")
            elif ind_score >= 0.6:
                reasons.append(f"from {ind}")
        if common_terms:
            reasons.append(f"shared motifs: {', '.join(common_terms[:3])}")
        if float(m.get("rating") or 0) >= 8.0:
            reasons.append(f"acclaimed {m['rating']}/10 rating")

        explanation = (
            "Hybrid match — " + "; ".join(reasons[:3]) + "."
            if reasons
            else f"High-rated {m.get('languageLabel', '')} pick ({m.get('rating', 0)}/10)."
        )

        match_pct = round(min(98.0, max(48.0, 44.0 + total * 56.0)), 1)

        ranked.append((total, {
            **m,
            "matchPercentage": match_pct,
            "commonTerms": common_terms,
            "explanation": explanation,
            "scoreBreakdown": {
                "tfidf": round(tfidf_score * 100),
                "genre": round(genre_score * 100),
                "language": round(lang_score * 100),
                "industry": round(ind_score * 100),
                "quality": round(quality_score * 100),
                "mood": round(mood_score * 100),
            },
            "source": "live-api" if m.get("source") == "tmdb-live" else "local-catalog",
        }))

    ranked.sort(key=lambda t: t[0], reverse=True)
    return [item[1] for item in ranked[:top_n]]


# ---------------------------------------------------------------------------
# Natural-Language Parsing (Mood, Genre, Language, Industry, Year, "Similar to")
# ---------------------------------------------------------------------------
def parse_release_year_filter(query: str) -> tuple[int | None, int | None, str | None]:
    lq = query.lower()
    m_exact = re.search(r"\b(19[5-9]\d|20[0-2]\d)\b", lq)
    if m_exact and not any(w in lq for w in ["after ", "before ", "since "]):
        y = int(m_exact.group(1))
        return y, y, f"Year: {y}"
    m_after = re.search(r"(?:after|since|from)\s+(19[5-9]\d|20[0-2]\d)", lq)
    if m_after:
        y = int(m_after.group(1))
        return y, 2026, f"Year: {y}+"
    m_before = re.search(r"(?:before|pre[- ]?)\s*(19[5-9]\d|20[0-2]\d)", lq)
    if m_before:
        y = int(m_before.group(1))
        return 1900, y, f"Year: ≤{y}"
    if any(w in lq for w in ["90s", "1990s"]):
        return 1990, 1999, "Era: 1990s"
    if any(w in lq for w in ["80s", "1980s"]):
        return 1980, 1989, "Era: 1980s"
    if any(w in lq for w in ["2000s"]):
        return 2000, 2009, "Era: 2000s"
    if any(w in lq for w in ["2010s"]):
        return 2010, 2019, "Era: 2010s"
    if any(w in lq for w in ["2020s", "recent", "latest", "modern", "new"]):
        return 2020, 2026, "Era: 2020s"
    if "classic" in lq:
        return 1900, 2005, "Era: Classic"
    return None, None, None


def detect_mood_from_query(query: str) -> str | None:
    lq = query.lower()
    for mood_name, meta in MOOD_TAXONOMY.items():
        if mood_name.lower() in lq:
            return mood_name
    for mood_name, meta in MOOD_TAXONOMY.items():
        if any(re.search(rf"\b{re.escape(kw)}\b", lq) for kw in meta["keywords"][:4]):
            return mood_name
    return None


# ---------------------------------------------------------------------------
# Public High-Level Engine Functions
# ---------------------------------------------------------------------------
def get_personalized_home(db: Session, user: User | None, top_n: int = 10) -> dict[str, Any]:
    profile = build_user_signal_profile(db, user)
    pool, fallback_used = get_candidate_pool(extra_languages=profile.preferred_languages[:3])
    is_personalized = profile.is_authenticated and not profile.is_cold_start

    recommended_for_you = _rank_hybrid(pool, profile, top_n=top_n)

    # Because You Watched
    because_seed = None
    because_items: list[dict[str, Any]] = []
    if profile.recent_watched:
        latest = profile.recent_watched[0]
        because_seed = latest["movie_title"]
        seed_obj = next((m for m in pool if m["id"] == latest["movie_id"]), None)
        if seed_obj is None:
            seed_obj = {
                "id": latest["movie_id"],
                "title": latest["movie_title"],
                "genres": latest["genres"],
                "originalLanguage": latest["original_language"],
                "languageLabel": latest["language_label"],
                "industry": latest["industry"],
                "overview": "",
                "keywords": "",
                "cast": [],
                "director": "",
            }
        because_items = _rank_hybrid(pool, profile, seed_movie=seed_obj, top_n=top_n)

    # Based on Your Ratings (highest rated >= 7)
    rating_seed = None
    rating_seed_score = None
    rating_items: list[dict[str, Any]] = []
    if profile.top_rated:
        top = profile.top_rated[0]
        rating_seed = top["movie_title"]
        rating_seed_score = top["rating"]
        seed_obj = next((m for m in pool if m["id"] == top["movie_id"]), None) or {
            "id": top["movie_id"],
            "title": top["movie_title"],
            "genres": top["genres"],
            "originalLanguage": top["original_language"],
            "industry": top["industry"],
            "overview": "",
            "keywords": "",
            "cast": [],
            "director": "",
        }
        rating_items = _rank_hybrid(pool, profile, seed_movie=seed_obj, top_n=top_n)

    # Your Favourite Genres
    fav_genres = list(profile.genre_weights.keys())[:3]
    if fav_genres:
        genre_pool = [m for m in pool if any(g in fav_genres for g in m.get("genres", []))]
        fav_genre_items = _rank_hybrid(genre_pool or pool, profile, top_n=top_n)
    else:
        fav_genre_items = _rank_hybrid(pool, profile, top_n=top_n)

    # Hidden Gems For You
    hidden_gems = _rank_hybrid(pool, profile, top_n=top_n, hidden_gem_mode=True)

    return {
        "personalized": is_personalized,
        "isGuest": not profile.is_authenticated,
        "isColdStart": profile.is_cold_start,
        "excludedWatchedCount": len(profile.watched_ids),
        "tmdbFallback": fallback_used,
        "dataSource": "local-catalog" if fallback_used else "tmdb-live",
        "recommendedForYou": recommended_for_you,
        "becauseYouWatched": {
            "seedTitle": because_seed,
            "items": because_items,
        },
        "basedOnYourRatings": {
            "seedTitle": rating_seed,
            "seedRating": rating_seed_score,
            "items": rating_items,
        },
        "yourFavouriteGenres": {
            "genres": fav_genres,
            "items": fav_genre_items,
        },
        "hiddenGemsForYou": hidden_gems,
    }


def get_mood_recommendations(db: Session, user: User | None, mood: str, top_n: int = 12) -> dict[str, Any]:
    matched_key = next((k for k in MOOD_TAXONOMY if k.lower() == mood.strip().lower()), None)
    if not matched_key:
        return {"mood": mood, "results": [], "description": "", "personalized": False, "tmdbFallback": False}

    profile = build_user_signal_profile(db, user)
    meta = MOOD_TAXONOMY[matched_key]
    pool, fallback_used = get_candidate_pool(extra_languages=profile.preferred_languages[:2])

    # Augment live TMDB pool with targeted mood genres when reachable
    if not fallback_used:
        try:
            extra = tmdb_core.safe_discover({
                "with_genres": "|".join(str(g) for g in meta["genre_ids"][:2]),
                "sort_by": "vote_average.desc",
                "vote_count.gte": 180,
                "page": 1,
            }, min_votes=100, require_poster=True, limit=18)
            pool = tmdb_core.dedupe_movies(extra + pool, min_votes=10, require_poster=True)
        except Exception:
            pass

    results = _rank_hybrid(pool, profile, mood=matched_key, top_n=top_n)
    return {
        "mood": matched_key,
        "description": meta["description"],
        "personalized": profile.is_authenticated and not profile.is_cold_start,
        "tmdbFallback": fallback_used,
        "excludedWatchedCount": len(profile.watched_ids),
        "results": results,
    }


def get_similar_hybrid(db: Session, user: User | None, movie_id: int, top_n: int = 6) -> dict[str, Any]:
    profile = build_user_signal_profile(db, user)
    fallback_used = False
    seed_movie: dict[str, Any] | None = None
    candidates: list[dict[str, Any]] = []

    if tmdb_core.tmdb_enabled():
        try:
            raw = tmdb_core.tmdb_get(f"/movie/{movie_id}", {"append_to_response": "recommendations,similar,credits,keywords"})
            seed_movie = tmdb_core.normalize_tmdb_movie(raw, detailed=True)
            recs = (raw.get("recommendations") or {}).get("results") or []
            sims = (raw.get("similar") or {}).get("results") or []
            candidates = tmdb_core.dedupe_movies(
                [tmdb_core.normalize_tmdb_movie(x) for x in recs + sims],
                min_votes=10,
                require_poster=True,
            )
        except Exception as exc:
            print(f"[HYBRID] Similar TMDB failed for {movie_id}, using local catalog: {exc}", flush=True)
            fallback_used = True
    else:
        fallback_used = True

    if seed_movie is None or len(candidates) < 4:
        local = load_real_local_catalog()
        if seed_movie is None:
            seed_movie = next((m for m in local if m["id"] == movie_id), None)
        candidates = tmdb_core.dedupe_movies(candidates + local, min_votes=0, require_poster=False)
        fallback_used = fallback_used or True

    if seed_movie is None:
        return {"results": [], "seedTitle": None, "tmdbFallback": fallback_used}

    ranked = _rank_hybrid(candidates, profile, seed_movie=seed_movie, top_n=top_n)
    return {
        "seedTitle": seed_movie["title"],
        "tmdbFallback": fallback_used,
        "personalized": profile.is_authenticated and not profile.is_cold_start,
        "results": ranked,
    }


def hybrid_discover_v2(
    db: Session,
    user: User | None,
    query: str = "",
    mood: str = "All",
    genre: str = "All",
    language: str = "All",
    industry: str = "All",
    min_rating: float = 0.0,
    top_n: int = 9,
) -> dict[str, Any]:
    profile = build_user_signal_profile(db, user)
    clean_query = (query or "").strip()
    detected_signals: list[str] = []
    personalized = False

    # 1) Mood detection (explicit override > NLP query)
    effective_mood = mood if mood and mood != "All" else (detect_mood_from_query(clean_query) or "All")
    if effective_mood != "All":
        detected_signals.append(f"Mood: {effective_mood}")

    # 2) Release year / era parsing
    min_year, max_year, year_signal = parse_release_year_filter(clean_query)
    if year_signal:
        detected_signals.append(year_signal)

    # 3) "Movies similar to <Title>" handling
    seed_title = tmdb_core.detect_similar_seed(clean_query)
    if seed_title:
        try:
            search_hits = tmdb_core.tmdb_get("/search/movie", {"query": seed_title, "include_adult": "false", "page": 1}).get("results", [])
            if search_hits:
                sim_res = get_similar_hybrid(db, user, int(search_hits[0]["id"]), top_n=top_n)
                return {
                    "results": sim_res["results"],
                    "source": "local-catalog" if sim_res["tmdbFallback"] else "live-api",
                    "tmdbFallback": sim_res["tmdbFallback"],
                    "personalized": sim_res["personalized"],
                    "detectedSignals": [f"Seed Film: {sim_res['seedTitle']}"] + detected_signals,
                    "message": f"Hybrid similarity ranking for films like “{sim_res['seedTitle']}”" + (" (watched films excluded)." if profile.watched_ids else "."),
                }
        except Exception as exc:
            print(f"[HYBRID] Similar seed lookup timed out, checking local catalog: {exc}", flush=True)
            local_hit = next((m for m in load_real_local_catalog() if seed_title.lower() in m["title"].lower()), None)
            if local_hit:
                ranked = _rank_hybrid(load_real_local_catalog(), profile, seed_movie=local_hit, top_n=top_n)
                return {
                    "results": ranked,
                    "source": "local-catalog",
                    "tmdbFallback": True,
                    "personalized": profile.is_authenticated and not profile.is_cold_start,
                    "detectedSignals": [f"Seed Film: {local_hit['title']}"] + detected_signals,
                    "message": f"TMDB temporarily unavailable — matched “{local_hit['title']}” against local real catalog using hybrid TF-IDF scoring.",
                }

    # 4) Apply saved user preferences when authenticated and query leaves language/industry open
    effective_lang = language
    effective_industry = industry
    effective_genre = genre
    has_prompt_lang = any(
        re.search(rf"\b{re.escape(kw)}\b", clean_query.lower())
        for kws, _, _ in tmdb_core.NLP_LANGUAGE_PATTERNS
        for kw in kws
    )
    if profile.is_authenticated and not profile.is_cold_start:
        if effective_lang == "All" and not has_prompt_lang and profile.preferred_languages:
            effective_lang = profile.preferred_languages[0]
            detected_signals.append(f"Preference: {tmdb_core.get_language_label(effective_lang)}")
            personalized = True
        if effective_genre == "All" and not clean_query and profile.preferred_genres:
            effective_genre = profile.preferred_genres[0]
            detected_signals.append(f"Preference Genre: {effective_genre}")
            personalized = True
        if effective_industry == "All" and effective_lang == "All" and not has_prompt_lang and profile.preferred_industries:
            effective_industry = profile.preferred_industries[0]
            detected_signals.append(f"Preference Industry: {effective_industry}")
            personalized = True

    # 5) Try Phase 3 live TMDB discovery first, with graceful local catalog fallback on timeout
    fallback_used = False
    candidates: list[dict[str, Any]] = []
    try:
        raw_res = tmdb_core.hybrid_discover(
            query=clean_query,
            mood="All",
            genre=effective_genre,
            language=effective_lang,
            industry=effective_industry,
            min_rating=min_rating,
            top_n=24,
        )
        candidates = raw_res.get("results") or []
        seen_vals = {s.split(":", 1)[-1].strip().lower() for s in detected_signals}
        for s in (raw_res.get("detectedSignals") or []):
            val = s.split(":", 1)[-1].strip().lower()
            if s not in detected_signals and val not in seen_vals:
                detected_signals.append(s)
                seen_vals.add(val)
    except Exception as exc:
        print(f"[HYBRID] Live TMDB discover failed, using local fallback: {exc}", flush=True)
        fallback_used = True

    if not candidates:
        candidates = load_real_local_catalog()
        fallback_used = True

    # Apply year / era & rating filters
    if min_year is not None and max_year is not None:
        yr_filtered = [m for m in candidates if m.get("year") and min_year <= m["year"] <= max_year]
        if yr_filtered:
            candidates = yr_filtered
    if min_rating > 0:
        candidates = [m for m in candidates if float(m.get("rating") or 0) >= min_rating]

    ranked = _rank_hybrid(
        candidates,
        profile,
        query_text=clean_query,
        mood=effective_mood,
        top_n=top_n,
    )

    msg = (
        f"TMDB temporarily unavailable — ranked {len(ranked)} real local catalog films using hybrid TF-IDF + preference scoring."
        if fallback_used
        else f"Hybrid TF-IDF + preference ranking across {len(candidates)} live TMDB candidates"
        + (f" ({len(profile.watched_ids)} watched excluded)." if profile.watched_ids else ".")
    )

    return {
        "results": ranked,
        "source": "local-catalog" if fallback_used else "live-api",
        "tmdbFallback": fallback_used,
        "personalized": personalized or (profile.is_authenticated and not profile.is_cold_start),
        "detectedSignals": detected_signals,
        "message": msg,
    }

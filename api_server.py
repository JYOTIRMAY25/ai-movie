"""
CineVerse AI — Live TMDB + TF-IDF Recommendation API Server (Phase 3).

Supports Bollywood, South Indian (Tamil, Telugu, Malayalam, Kannada),
Regional Indian (Bengali, Marathi, Punjabi, etc.), Hollywood, and
International Cinema (Korean, Japanese, French, Spanish, etc.).

Reads TMDB_API_KEY and TMDB_BASE_URL from d:\\moive\\.env (server-side only;
never exposed to the frontend bundle).

Usage:
    python api_server.py

Authentication endpoints are intentionally NOT mocked (authEnabled: False).
"""

from __future__ import annotations

import json
import os
import re
import time
import urllib.error
import urllib.parse
import urllib.request
from concurrent.futures import ThreadPoolExecutor
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from typing import Any
from urllib.parse import parse_qs, urlparse

from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity


# ---------------------------------------------------------------------------
# Environment loader (no python-dotenv dependency required)
# ---------------------------------------------------------------------------
def load_dotenv(path: str) -> None:
    if not os.path.exists(path):
        return
    with open(path, encoding="utf-8") as f:
        for line in f:
            stripped = line.strip()
            if not stripped or stripped.startswith("#") or "=" not in stripped:
                continue
            key, val = stripped.split("=", 1)
            key = key.strip()
            val = val.strip().strip('"').strip("'")
            if key and key not in os.environ:
                os.environ[key] = val


BASE_DIR = os.path.dirname(os.path.abspath(__file__))
load_dotenv(os.path.join(BASE_DIR, ".env"))

TMDB_API_KEY = os.environ.get("TMDB_API_KEY", "").strip()
TMDB_BASE_URL = os.environ.get("TMDB_BASE_URL", "https://api.themoviedb.org/3").rstrip("/")
TMDB_IMG_POSTER = "https://image.tmdb.org/t/p/w500"
TMDB_IMG_BACKDROP = "https://image.tmdb.org/t/p/w1280"
TMDB_IMG_PROFILE = "https://image.tmdb.org/t/p/w185"

_CACHE: dict[str, tuple[float, Any]] = {}
CACHE_TTL_SECONDS = 300
_TMDB_CIRCUIT_OPEN_UNTIL: float = 0.0
_TMDB_CIRCUIT_COOLDOWN = 45.0

LANGUAGE_LABELS: dict[str, str] = {
    "hi": "Hindi",
    "ta": "Tamil",
    "te": "Telugu",
    "ml": "Malayalam",
    "kn": "Kannada",
    "bn": "Bengali",
    "mr": "Marathi",
    "pa": "Punjabi",
    "gu": "Gujarati",
    "or": "Odia",
    "as": "Assamese",
    "ur": "Urdu",
    "en": "English",
    "ko": "Korean",
    "ja": "Japanese",
    "fr": "French",
    "es": "Spanish",
    "de": "German",
    "it": "Italian",
    "zh": "Chinese",
    "cn": "Cantonese",
    "pt": "Portuguese",
    "ru": "Russian",
    "fa": "Persian",
    "tr": "Turkish",
    "th": "Thai",
    "id": "Indonesian",
}

SOUTH_INDIAN_LANGS = {"ta", "te", "ml", "kn"}
REGIONAL_INDIAN_LANGS = {"bn", "mr", "pa", "gu", "or", "as", "ur"}
ALL_INDIAN_LANGS = {"hi"} | SOUTH_INDIAN_LANGS | REGIONAL_INDIAN_LANGS
INTL_PRIMARY_LANGS = ["ko", "ja", "fr", "es"]

INDUSTRY_LANG_MAP: dict[str, list[str]] = {
    "Bollywood": ["hi"],
    "South Indian": ["ta", "te", "ml", "kn"],
    "Regional Indian": ["bn", "mr", "pa", "gu", "or", "as"],
    "Hollywood": ["en"],
    "International": ["ko", "ja", "fr", "es", "de", "it", "zh", "pt", "fa"],
}

MOOD_KEYWORDS: dict[str, list[str]] = {
    "Thrilling": ["action", "thriller", "battle", "chase", "war", "assassin", "fight", "heist", "spy", "survival", "tension"],
    "Mind-Bending": ["dream", "simulation", "consciousness", "philosophy", "mystery", "twist", "illusion", "time", "quantum", "multiverse", "memory", "reality", "alien", "ai"],
    "Emotional": ["family", "love", "friendship", "hope", "redemption", "father", "sacrifice", "loss", "isolation", "heart", "grief", "humanity", "emotional", "tear"],
    "Epic": ["epic", "quest", "fantasy", "space", "exploration", "hero", "journey", "mythic", "kingdom", "empire", "wormhole", "planet", "universe", "warrior"],
    "Dark & Gritty": ["crime", "murder", "dark", "corruption", "villain", "noir", "mafia", "revenge", "anarchy", "killer", "detective", "gangster", "brutal"],
    "Light & Wonder": ["comedy", "animated", "animation", "humor", "fun", "music", "magic", "wonder", "whimsical", "romance", "college"],
}

MOOD_TO_GENRE_IDS: dict[str, list[int]] = {
    "Thrilling": [28, 53],
    "Mind-Bending": [878, 9648],
    "Emotional": [18, 10749],
    "Epic": [12, 14, 28],
    "Dark & Gritty": [80, 53],
    "Light & Wonder": [35, 16, 10749],
}

GENRE_NAME_TO_ID_FALLBACK: dict[str, int] = {
    "Action": 28,
    "Adventure": 12,
    "Animation": 16,
    "Comedy": 35,
    "Crime": 80,
    "Documentary": 99,
    "Drama": 18,
    "Family": 10751,
    "Fantasy": 14,
    "History": 36,
    "Horror": 27,
    "Music": 10402,
    "Mystery": 9648,
    "Romance": 10749,
    "Science Fiction": 878,
    "Thriller": 53,
    "War": 10752,
    "Western": 37,
}

_GENRE_MAP: dict[int, str] = {}
_GENRE_NAME_TO_ID: dict[str, int] = dict(GENRE_NAME_TO_ID_FALLBACK)


# ---------------------------------------------------------------------------
# Industry & Language classification (strictly accurate)
# ---------------------------------------------------------------------------
def classify_industry(lang: str, origin_countries: list[str] | None = None) -> str:
    code = (lang or "").lower()
    countries = {c.upper() for c in (origin_countries or [])}
    if code == "hi":
        return "Bollywood"
    if code in SOUTH_INDIAN_LANGS:
        return "South Indian"
    if code in REGIONAL_INDIAN_LANGS:
        return "Regional Indian"
    if code == "en":
        if "IN" in countries and not (countries & {"US", "GB", "CA", "AU"}):
            return "Regional Indian"
        return "Hollywood"
    if "IN" in countries:
        return "Regional Indian"
    return "International"


def get_language_label(lang: str) -> str:
    code = (lang or "").lower()
    return LANGUAGE_LABELS.get(code, code.upper() if code else "Unknown")


# ---------------------------------------------------------------------------
# TMDB HTTP client with TTL cache & retry backoff
# ---------------------------------------------------------------------------
def tmdb_enabled() -> bool:
    return bool(TMDB_API_KEY)


def tmdb_get(path: str, params: dict[str, Any] | None = None, ttl: int = CACHE_TTL_SECONDS) -> Any:
    global _TMDB_CIRCUIT_OPEN_UNTIL
    if not tmdb_enabled():
        raise RuntimeError("TMDB_API_KEY is not configured")

    q = {"api_key": TMDB_API_KEY, "language": "en-US"}
    if params:
        for k, v in params.items():
            if v is not None and v != "":
                q[k] = v

    cache_key = f"{path}?{urllib.parse.urlencode(sorted(q.items()))}"
    now = time.time()
    cached = _CACHE.get(cache_key)
    if cached and cached[0] > now:
        return cached[1]

    if now < _TMDB_CIRCUIT_OPEN_UNTIL:
        raise TimeoutError("TMDB temporarily unreachable (circuit breaker active)")

    url = f"{TMDB_BASE_URL}{path}?{urllib.parse.urlencode(q)}"
    last_err: Exception | None = None
    data = None
    for attempt in range(2):
        try:
            req = urllib.request.Request(
                url,
                headers={
                    "Accept": "application/json",
                    "User-Agent": "CineVerseAI/5.0",
                    "Connection": "close",
                },
            )
            with urllib.request.urlopen(req, timeout=7) as resp:
                data = json.loads(resp.read().decode("utf-8"))
            _TMDB_CIRCUIT_OPEN_UNTIL = 0.0
            break
        except urllib.error.HTTPError as exc:
            if 400 <= exc.code < 500:
                raise
            last_err = exc
            if attempt < 1:
                time.sleep(0.3)
        except Exception as exc:
            last_err = exc
            if attempt < 1:
                time.sleep(0.3)

    if data is None:
        _TMDB_CIRCUIT_OPEN_UNTIL = time.time() + _TMDB_CIRCUIT_COOLDOWN
        raise last_err or RuntimeError("TMDB request failed")

    _CACHE[cache_key] = (now + ttl, data)
    return data


def ensure_genre_map() -> dict[int, str]:
    global _GENRE_MAP, _GENRE_NAME_TO_ID
    if _GENRE_MAP:
        return _GENRE_MAP
    if tmdb_enabled():
        try:
            data = tmdb_get("/genre/movie/list", ttl=3600)
            for item in data.get("genres", []):
                gid = int(item["id"])
                name = str(item["name"])
                _GENRE_MAP[gid] = name
                _GENRE_NAME_TO_ID[name] = gid
        except Exception as exc:
            print(f"[TMDB] Genre fetch warning: {exc}")
    if not _GENRE_MAP:
        _GENRE_MAP = {v: k for k, v in GENRE_NAME_TO_ID_FALLBACK.items()}
    return _GENRE_MAP


def assign_moods(text: str) -> list[str]:
    lower = text.lower()
    moods = [m for m, kws in MOOD_KEYWORDS.items() if any(kw in lower for kw in kws)]
    return moods or ["Epic"]


def normalize_tmdb_movie(item: dict[str, Any], detailed: bool = False) -> dict[str, Any]:
    gmap = ensure_genre_map()
    if "genres" in item and isinstance(item["genres"], list) and item["genres"] and isinstance(item["genres"][0], dict):
        genres = [str(g["name"]) for g in item["genres"]]
    else:
        genres = [gmap[gid] for gid in item.get("genre_ids", []) if gid in gmap]

    orig_lang = str(item.get("original_language") or "en").lower()
    origin_countries: list[str] = []
    if isinstance(item.get("origin_country"), list):
        origin_countries = [str(c).upper() for c in item["origin_country"]]
    elif isinstance(item.get("production_countries"), list):
        origin_countries = [str(c.get("iso_3166_1", "")).upper() for c in item["production_countries"] if c.get("iso_3166_1")]

    industry = classify_industry(orig_lang, origin_countries)
    lang_label = get_language_label(orig_lang)

    release_date = str(item.get("release_date") or "")
    year = int(release_date[:4]) if len(release_date) >= 4 and release_date[:4].isdigit() else 0
    poster_path = item.get("poster_path")
    backdrop_path = item.get("backdrop_path")
    valid_poster = (
        f"{TMDB_IMG_POSTER}{poster_path}"
        if isinstance(poster_path, str) and poster_path.startswith("/") and poster_path not in ("/null", "/undefined")
        else ""
    )
    valid_backdrop = (
        f"{TMDB_IMG_BACKDROP}{backdrop_path}"
        if isinstance(backdrop_path, str) and backdrop_path.startswith("/") and backdrop_path not in ("/null", "/undefined")
        else "/assets/hero-interstellar.jpg"
    )

    cast_members: list[dict[str, str]] = []
    cast_names: list[str] = []
    director = ""
    keywords_list: list[str] = []

    if detailed:
        credits = item.get("credits") or {}
        for crew_member in credits.get("crew", []):
            if crew_member.get("job") == "Director":
                director = str(crew_member.get("name", ""))
                break
        for c in (credits.get("cast") or [])[:12]:
            name = str(c.get("name", ""))
            if name:
                cast_names.append(name)
                prof = c.get("profile_path")
                cast_members.append({
                    "name": name,
                    "character": str(c.get("character", "")),
                    "profileUrl": f"{TMDB_IMG_PROFILE}{prof}" if prof else "",
                })
        kw_block = item.get("keywords") or {}
        keywords_list = [str(k.get("name", "")) for k in (kw_block.get("keywords") or [])[:18] if k.get("name")]

    overview = str(item.get("overview") or "").strip()
    keywords_str = " ".join(keywords_list) if keywords_list else " ".join(genres).lower()
    mood_corpus = f"{item.get('title', '')} {overview} {keywords_str} {' '.join(genres)}"
    vote_avg = float(item.get("vote_average") or 0.0)
    vote_count = int(item.get("vote_count") or 0)
    popularity = float(item.get("popularity") or 0.0)

    return {
        "id": int(item["id"]),
        "title": str(item.get("title") or item.get("original_title") or "Untitled"),
        "originalTitle": str(item.get("original_title") or item.get("title") or ""),
        "originalLanguage": orig_lang,
        "languageLabel": lang_label,
        "industry": industry,
        "originCountries": origin_countries,
        "tagline": str(item.get("tagline") or ""),
        "genres": genres or ["Drama"],
        "overview": overview or f"A {lang_label} film indexed from TMDB.",
        "keywords": keywords_str,
        "cast": cast_names,
        "castMembers": cast_members,
        "director": director or "",
        "rating": round(vote_avg, 1),
        "voteCount": vote_count,
        "popularity": round(popularity, 2),
        "releaseDate": release_date,
        "year": year,
        "runtime": int(item.get("runtime") or 0),
        "posterUrl": valid_poster,
        "backdropUrl": valid_backdrop,
        "isHiddenGem": vote_avg >= 7.4 and 150 <= vote_count <= 9500,
        "moods": assign_moods(mood_corpus),
        "isFixture": False,
        "source": "tmdb-live",
    }


def dedupe_movies(movies: list[dict[str, Any]], min_votes: int = 10, require_poster: bool = False) -> list[dict[str, Any]]:
    seen: set[int] = set()
    out: list[dict[str, Any]] = []
    for m in movies:
        mid = int(m["id"])
        if mid in seen:
            continue
        if m.get("voteCount", 0) < min_votes:
            continue
        if require_poster and not m.get("posterUrl"):
            continue
        seen.add(mid)
        out.append(m)
    return out


def safe_discover(params: dict[str, Any], min_votes: int = 10, require_poster: bool = True, limit: int = 14) -> list[dict[str, Any]]:
    try:
        raw = tmdb_get("/discover/movie", {"include_adult": "false", **params}).get("results", [])
        return dedupe_movies([normalize_tmdb_movie(x) for x in raw], min_votes=min_votes, require_poster=require_poster)[:limit]
    except Exception as exc:
        print(f"[TMDB] Discover error ({params}): {exc}")
        return []


def fetch_language_collection(lang: str, sort_by: str = "popularity.desc", min_votes: int = 20, limit: int = 12, extra: dict[str, Any] | None = None) -> list[dict[str, Any]]:
    params: dict[str, Any] = {
        "with_original_language": lang,
        "sort_by": sort_by,
        "vote_count.gte": min_votes,
        "page": 1,
    }
    if extra:
        params.update(extra)
    return safe_discover(params, min_votes=min_votes, require_poster=True, limit=limit)


# ---------------------------------------------------------------------------
# Phase 3: Homepage (all 10 ordered cinema sections)
# ---------------------------------------------------------------------------
def build_home_payload() -> dict[str, Any]:
    ensure_genre_map()

    tasks = {
        "trending": lambda: dedupe_movies([normalize_tmdb_movie(x) for x in tmdb_get("/trending/movie/week", {"page": 1}).get("results", [])], min_votes=20, require_poster=True)[:14],
        "bollywood": lambda: fetch_language_collection("hi", "popularity.desc", min_votes=40, limit=14),
        "hollywood": lambda: safe_discover({"with_original_language": "en", "sort_by": "popularity.desc", "vote_count.gte": 400, "page": 1}, min_votes=400, limit=14),
        "tamil": lambda: fetch_language_collection("ta", "vote_count.desc", min_votes=30, limit=12),
        "telugu": lambda: fetch_language_collection("te", "vote_count.desc", min_votes=30, limit=12),
        "malayalam": lambda: fetch_language_collection("ml", "vote_count.desc", min_votes=25, limit=12),
        "kannada": lambda: fetch_language_collection("kn", "vote_count.desc", min_votes=15, limit=12),
        "bengali": lambda: fetch_language_collection("bn", "vote_count.desc", min_votes=15, limit=10),
        "marathi": lambda: fetch_language_collection("mr", "vote_count.desc", min_votes=10, limit=10),
        "punjabi": lambda: fetch_language_collection("pa", "vote_count.desc", min_votes=8, limit=10),
        "korean": lambda: fetch_language_collection("ko", "vote_count.desc", min_votes=200, limit=12),
        "japanese": lambda: fetch_language_collection("ja", "vote_count.desc", min_votes=250, limit=12),
        "french": lambda: fetch_language_collection("fr", "vote_count.desc", min_votes=200, limit=12),
        "spanish": lambda: fetch_language_collection("es", "vote_count.desc", min_votes=200, limit=12),
        "indianClassics": lambda: safe_discover({
            "with_original_language": "hi|ta|te|ml|bn|mr",
            "primary_release_date.lte": "2006-12-31",
            "vote_average.gte": 7.3,
            "vote_count.gte": 80,
            "sort_by": "vote_average.desc",
            "page": 1,
        }, min_votes=80, limit=14),
        "hiddenGems": lambda: safe_discover({
            "sort_by": "vote_average.desc",
            "vote_count.gte": 500,
            "vote_count.lte": 5500,
            "vote_average.gte": 7.8,
            "page": 1,
        }, min_votes=500, limit=12),
    }

    results: dict[str, list[dict[str, Any]]] = {}
    with ThreadPoolExecutor(max_workers=4) as pool:
        futures = {name: pool.submit(fn) for name, fn in tasks.items()}
        for name, fut in futures.items():
            try:
                results[name] = fut.result()
            except Exception as exc:
                print(f"[HOME] Section '{name}' warning: {exc}")
                results[name] = []

    trending = results["trending"]
    bollywood = results["bollywood"]
    hollywood = results["hollywood"] or [m for m in trending if m["originalLanguage"] == "en"][:14]
    indian_classics = results["indianClassics"]
    hidden_gems = results["hiddenGems"]
    for g in hidden_gems:
        g["isHiddenGem"] = True

    south_by_lang = {
        "ta": results["tamil"],
        "te": results["telugu"],
        "ml": results["malayalam"],
        "kn": results["kannada"],
    }
    south_mixed = dedupe_movies(
        [m for pair in zip(results["tamil"], results["telugu"], results["malayalam"], results["kannada"]) for m in pair]
        + results["tamil"] + results["telugu"] + results["malayalam"] + results["kannada"],
        min_votes=10,
    )[:14]

    regional_by_lang = {
        "bn": results["bengali"],
        "mr": results["marathi"],
        "pa": results["punjabi"],
    }
    regional_mixed = dedupe_movies(
        results["bengali"][:5] + results["marathi"][:5] + results["punjabi"][:4]
        + results["bengali"] + results["marathi"] + results["punjabi"],
        min_votes=5,
    )[:14]

    intl_by_lang = {
        "ko": results["korean"],
        "ja": results["japanese"],
        "fr": results["french"],
        "es": results["spanish"],
    }
    intl_mixed = dedupe_movies(
        results["korean"][:4] + results["japanese"][:4] + results["french"][:3] + results["spanish"][:3]
        + results["korean"] + results["japanese"] + results["french"] + results["spanish"],
        min_votes=50,
    )[:14]

    # Featured hero: prefer live TMDB-backed Interstellar (157336) so every hero
    # field (title, backdrop, poster, rating, year, genres, runtime, overview, director)
    # originates atomically from the same TMDB movie record.
    hero = None
    try:
        hero = normalize_tmdb_movie(
            tmdb_get("/movie/157336", {"append_to_response": "credits,keywords"}),
            detailed=True,
        )
    except Exception:
        hero_candidate = next((m for m in trending if m["backdropUrl"].startswith("http")), trending[0] if trending else None)
        hero = hero_candidate
        if hero_candidate:
            try:
                hero = normalize_tmdb_movie(
                    tmdb_get(f"/movie/{hero_candidate['id']}", {"append_to_response": "credits,keywords"}),
                    detailed=True,
                )
            except Exception:
                pass

    all_movies = dedupe_movies(
        trending + bollywood + hollywood + south_mixed + regional_mixed + intl_mixed + indian_classics + hidden_gems,
        min_votes=5,
    )

    return {
        "hero": hero,
        "trending": trending,
        "bollywoodSpotlight": bollywood,
        "hollywoodCollection": hollywood,
        "southIndian": south_mixed,
        "southByLanguage": south_by_lang,
        "regionalIndian": regional_mixed,
        "regionalByLanguage": regional_by_lang,
        "international": intl_mixed,
        "internationalByLanguage": intl_by_lang,
        "indianClassics": indian_classics,
        "hiddenGems": hidden_gems,
        "recommended": bollywood[:6] + hollywood[:6],
        "movies": all_movies,
        "source": "live-api",
        "tmdbEnabled": True,
    }


# ---------------------------------------------------------------------------
# Phase 3: Dedicated Bollywood Cinema Hub Endpoint
# ---------------------------------------------------------------------------
def build_bollywood_payload() -> dict[str, Any]:
    ensure_genre_map()

    tasks = {
        "trending": lambda: fetch_language_collection(
            "hi", "popularity.desc", min_votes=15, limit=14,
            extra={"primary_release_date.gte": "2023-01-01"},
        ),
        "popular": lambda: fetch_language_collection("hi", "vote_count.desc", min_votes=120, limit=14),
        "newReleases": lambda: fetch_language_collection(
            "hi", "primary_release_date.desc", min_votes=5, limit=14,
            extra={"primary_release_date.gte": "2024-06-01", "primary_release_date.lte": "2026-12-31"},
        ),
        "topRated": lambda: fetch_language_collection(
            "hi", "vote_average.desc", min_votes=180, limit=14,
        ),
        "classics": lambda: fetch_language_collection(
            "hi", "vote_average.desc", min_votes=70, limit=14,
            extra={"primary_release_date.lte": "2005-12-31"},
        ),
        "underrated": lambda: fetch_language_collection(
            "hi", "vote_average.desc", min_votes=45, limit=14,
            extra={"vote_count.lte": 350, "vote_average.gte": 7.2},
        ),
        "genre_Drama": lambda: fetch_language_collection("hi", "vote_count.desc", min_votes=60, limit=12, extra={"with_genres": "18"}),
        "genre_Thriller": lambda: fetch_language_collection("hi", "vote_count.desc", min_votes=40, limit=12, extra={"with_genres": "53"}),
        "genre_Romance": lambda: fetch_language_collection("hi", "vote_count.desc", min_votes=50, limit=12, extra={"with_genres": "10749"}),
        "genre_Action": lambda: fetch_language_collection("hi", "vote_count.desc", min_votes=45, limit=12, extra={"with_genres": "28"}),
        "genre_Comedy": lambda: fetch_language_collection("hi", "vote_count.desc", min_votes=50, limit=12, extra={"with_genres": "35"}),
        "genre_Crime": lambda: fetch_language_collection("hi", "vote_count.desc", min_votes=40, limit=12, extra={"with_genres": "80"}),
    }

    results: dict[str, list[dict[str, Any]]] = {}
    with ThreadPoolExecutor(max_workers=4) as pool:
        futures = {name: pool.submit(fn) for name, fn in tasks.items()}
        for name, fut in futures.items():
            try:
                results[name] = fut.result()
            except Exception as exc:
                print(f"[BOLLYWOOD] Section '{name}' warning: {exc}")
                results[name] = []

    hero_candidate = (results["trending"] or results["popular"] or [None])[0]
    hero = hero_candidate
    if hero_candidate:
        try:
            hero = normalize_tmdb_movie(
                tmdb_get(f"/movie/{hero_candidate['id']}", {"append_to_response": "credits,keywords"}),
                detailed=True,
            )
        except Exception:
            pass

    return {
        "hero": hero,
        "trending": results["trending"],
        "popular": results["popular"],
        "newReleases": results["newReleases"],
        "topRated": results["topRated"],
        "classics": results["classics"],
        "underrated": results["underrated"],
        "byGenre": {
            "Drama": results["genre_Drama"],
            "Thriller": results["genre_Thriller"],
            "Romance": results["genre_Romance"],
            "Action": results["genre_Action"],
            "Comedy": results["genre_Comedy"],
            "Crime": results["genre_Crime"],
        },
        "source": "live-api",
    }


# ---------------------------------------------------------------------------
# Phase 3: Live Functional Explore Endpoint (Industry, Language, Genre, Year, Rating, Sort)
# ---------------------------------------------------------------------------
def build_explore_payload(qs: dict[str, list[str]]) -> dict[str, Any]:
    ensure_genre_map()

    industry = (qs.get("industry") or ["All"])[0].strip()
    language = (qs.get("language") or ["All"])[0].strip().lower()
    genre = (qs.get("genre") or ["All"])[0].strip()
    year_param = (qs.get("year") or ["All"])[0].strip()
    min_rating = float((qs.get("minRating") or ["0"])[0] or 0)
    sort_by = (qs.get("sort") or ["popularity-desc"])[0].strip()
    collection = (qs.get("collection") or [""])[0].strip()
    q_text = (qs.get("q") or [""])[0].strip()
    page = max(1, int((qs.get("page") or ["1"])[0] or 1))

    sort_map = {
        "popularity-desc": "popularity.desc",
        "rating-desc": "vote_average.desc",
        "votes-desc": "vote_count.desc",
        "year-desc": "primary_release_date.desc",
        "release-desc": "primary_release_date.desc",
        "year-asc": "primary_release_date.asc",
        "release-asc": "primary_release_date.asc",
        "title-asc": "original_title.asc",
    }
    tmdb_sort = sort_map.get(sort_by, "popularity.desc")

    # If user typed a search query, search TMDB directly then apply client/local filters
    if q_text:
        raw = tmdb_get("/search/movie", {"query": q_text, "include_adult": "false", "page": page}).get("results", [])
        movies = dedupe_movies([normalize_tmdb_movie(x) for x in raw], min_votes=0, require_poster=False)
        if industry and industry != "All":
            movies = [m for m in movies if m["industry"].lower() == industry.lower()]
        if language and language != "all":
            movies = [m for m in movies if m["originalLanguage"] == language]
        if genre and genre != "All":
            movies = [m for m in movies if genre in m["genres"]]
        if min_rating > 0:
            movies = [m for m in movies if m["rating"] >= min_rating]
        return {"movies": movies, "page": page, "totalPages": 1, "totalResults": len(movies), "source": "live-api"}

    params: dict[str, Any] = {
        "include_adult": "false",
        "sort_by": tmdb_sort,
        "page": page,
        "vote_count.gte": 15,
    }

    if tmdb_sort == "vote_average.desc":
        params["vote_count.gte"] = 60

    # Language / Industry filter
    if language and language != "all":
        params["with_original_language"] = language
        if language in ("bn", "mr", "pa", "kn"):
            params["vote_count.gte"] = 5
    elif industry and industry != "All" and industry in INDUSTRY_LANG_MAP:
        langs = INDUSTRY_LANG_MAP[industry]
        params["with_original_language"] = "|".join(langs)
        if industry in ("Regional Indian",):
            params["vote_count.gte"] = 5
        elif industry == "South Indian":
            params["vote_count.gte"] = 15
        elif industry == "Bollywood":
            params["vote_count.gte"] = 20

    # Genre filter
    if genre and genre != "All" and genre in _GENRE_NAME_TO_ID:
        params["with_genres"] = str(_GENRE_NAME_TO_ID[genre])

    # Year / Era filter
    if year_param and year_param != "All":
        if re.fullmatch(r"\d{4}", year_param):
            params["primary_release_year"] = year_param
        elif year_param == "2020s":
            params["primary_release_date.gte"] = "2020-01-01"
            params["primary_release_date.lte"] = "2029-12-31"
        elif year_param == "2010s":
            params["primary_release_date.gte"] = "2010-01-01"
            params["primary_release_date.lte"] = "2019-12-31"
        elif year_param == "2000s":
            params["primary_release_date.gte"] = "2000-01-01"
            params["primary_release_date.lte"] = "2009-12-31"
        elif year_param == "1990s":
            params["primary_release_date.gte"] = "1990-01-01"
            params["primary_release_date.lte"] = "1999-12-31"
        elif year_param == "Classic":
            params["primary_release_date.lte"] = "1999-12-31"

    # Special named collections
    if collection == "indian-classics":
        params["with_original_language"] = "hi|ta|te|ml|bn|mr"
        params["primary_release_date.lte"] = "2006-12-31"
        params["vote_average.gte"] = max(min_rating, 7.2)
        params["vote_count.gte"] = 50
    elif collection == "underrated-hindi":
        params["with_original_language"] = "hi"
        params["vote_count.gte"] = 40
        params["vote_count.lte"] = 400
        params["vote_average.gte"] = max(min_rating, 7.2)
    elif collection == "bollywood-new":
        params["with_original_language"] = "hi"
        params["primary_release_date.gte"] = "2024-06-01"
        params["primary_release_date.lte"] = "2026-12-31"
        params["vote_count.gte"] = 5
    elif collection == "hidden-gems":
        params["vote_count.gte"] = 400
        params["vote_count.lte"] = 6000
        params["vote_average.gte"] = max(min_rating, 7.6)

    if min_rating > 0:
        params["vote_average.gte"] = max(float(params.get("vote_average.gte", 0)), min_rating)

    # Guard against future unreleased placeholders when sorting by release date desc
    if tmdb_sort == "primary_release_date.desc" and "primary_release_date.lte" not in params:
        params["primary_release_date.lte"] = "2026-12-31"

    raw = tmdb_get("/discover/movie", params)
    movies = dedupe_movies(
        [normalize_tmdb_movie(x) for x in raw.get("results", [])],
        min_votes=0,
        require_poster=False,
    )

    if sort_by == "title-asc":
        movies.sort(key=lambda m: m["title"].lower())

    return {
        "movies": movies,
        "page": int(raw.get("page", page)),
        "totalPages": min(int(raw.get("total_pages", 1)), 500),
        "totalResults": int(raw.get("total_results", len(movies))),
        "source": "live-api",
    }


# ---------------------------------------------------------------------------
# Phase 3: Upgraded Natural-Language AI Discovery (Bollywood, Regional, "Similar to X")
# ---------------------------------------------------------------------------
NLP_LANGUAGE_PATTERNS: list[tuple[list[str], str, str]] = [
    (["bollywood", "hindi"], "hi", "Hindi / Bollywood"),
    (["tamil", "kollywood"], "ta", "Tamil"),
    (["telugu", "tollywood"], "te", "Telugu"),
    (["malayalam", "mollywood"], "ml", "Malayalam"),
    (["kannada", "sandalwood"], "kn", "Kannada"),
    (["bengali", "bangla"], "bn", "Bengali"),
    (["marathi"], "mr", "Marathi"),
    (["punjabi"], "pa", "Punjabi"),
    (["korean", "k-movie", "kdrama", "seoul"], "ko", "Korean"),
    (["japanese", "anime", "japan"], "ja", "Japanese"),
    (["french", "france"], "fr", "French"),
    (["spanish", "spain"], "es", "Spanish"),
    (["hollywood", "american", "english"], "en", "English / Hollywood"),
]

NLP_GENRE_PATTERNS: list[tuple[list[str], int, str]] = [
    (["sci-fi", "science fiction", "science-fiction", "space", "future", "alien", "time travel", "multiverse", "cyberpunk"], 878, "Science Fiction"),
    (["emotional", "heartbreaking", "heartwarming", "moving", "touching", "tearjerker", "family", "drama"], 18, "Drama"),
    (["thriller", "suspense", "tension", "psychological"], 53, "Thriller"),
    (["mystery", "whodunit", "detective", "investigation", "twist"], 9648, "Mystery"),
    (["action", "mass", "stunt", "combat", "fight", "battle", "war"], 28, "Action"),
    (["romantic", "romance", "love story", "love"], 10749, "Romance"),
    (["comedy", "funny", "laugh", "feel-good", "feel good", "hilarious"], 35, "Comedy"),
    (["crime", "gangster", "mafia", "noir", "heist", "revenge"], 80, "Crime"),
    (["horror", "scary", "ghost", "supernatural"], 27, "Horror"),
    (["fantasy", "mythic", "magic", "epic quest"], 14, "Fantasy"),
    (["animated", "animation", "anime"], 16, "Animation"),
]


def detect_similar_seed(query: str) -> str | None:
    patterns = [
        r"(?:movies?|films?|shows?)\s+similar\s+to\s+(.+)",
        r"similar\s+to\s+(.+)",
        r"(?:movies?|films?)\s+like\s+(.+)",
        r"recommendations?\s+like\s+(.+)",
    ]
    for pat in patterns:
        match = re.search(pat, query, flags=re.IGNORECASE)
        if match:
            title = match.group(1).strip(" \"'.?!")
            if len(title) >= 2:
                return title
    return None


def hybrid_discover(
    query: str,
    mood: str = "All",
    genre: str = "All",
    language: str = "All",
    industry: str = "All",
    min_rating: float = 0.0,
    top_n: int = 9,
) -> dict[str, Any]:
    ensure_genre_map()
    clean_query = (query or "").strip()
    lower_q = clean_query.lower()
    detected_signals: list[str] = []

    # 1) Check for "Movies similar to <Title>" intent first!
    seed_title = detect_similar_seed(clean_query)
    if seed_title:
        try:
            search_res = tmdb_get("/search/movie", {"query": seed_title, "include_adult": "false", "page": 1}).get("results", [])
            if search_res:
                seed_basic = search_res[0]
                seed_id = int(seed_basic["id"])
                seed_detail = tmdb_get(f"/movie/{seed_id}", {"append_to_response": "recommendations,similar,keywords,credits"})
                seed_movie = normalize_tmdb_movie(seed_detail, detailed=True)
                detected_signals.append(f"Seed Film: {seed_movie['title']} ({seed_movie['languageLabel']})")

                recs_raw = (seed_detail.get("recommendations") or {}).get("results") or []
                sim_raw = (seed_detail.get("similar") or {}).get("results") or []
                same_lang_extra: list[dict[str, Any]] = []
                if seed_movie["originalLanguage"] != "en":
                    same_lang_extra = tmdb_get("/discover/movie", {
                        "with_original_language": seed_movie["originalLanguage"],
                        "with_genres": "|".join(str(_GENRE_NAME_TO_ID[g]) for g in seed_movie["genres"][:2] if g in _GENRE_NAME_TO_ID),
                        "sort_by": "vote_average.desc",
                        "vote_count.gte": 40,
                        "include_adult": "false",
                        "page": 1,
                    }).get("results", [])

                pool = dedupe_movies(
                    [normalize_tmdb_movie(x) for x in recs_raw + sim_raw + same_lang_extra if int(x.get("id", 0)) != seed_id],
                    min_votes=15,
                    require_poster=True,
                )

                # Rank using real TF-IDF cosine similarity against seed film's metadata
                seed_text = f"{seed_movie['title']} {' '.join(seed_movie['genres'])} {seed_movie['overview']} {seed_movie['keywords']} {seed_movie['languageLabel']}"
                docs = [seed_text] + [
                    f"{m['title']} {' '.join(m['genres'])} {m['overview']} {m['keywords']} {m['languageLabel']}"
                    for m in pool
                ]
                vec = TfidfVectorizer(max_features=4000, stop_words="english", ngram_range=(1, 2))
                mat = vec.fit_transform(docs)
                sims = cosine_similarity(mat[0:1], mat[1:])[0]
                feat = vec.get_feature_names_out()
                seed_arr = mat[0].toarray()[0]

                ranked = []
                for idx, m in enumerate(pool):
                    if genre and genre != "All" and genre not in m["genres"]:
                        continue
                    if language and language != "All" and m["originalLanguage"] != language.lower():
                        continue
                    sim_score = float(sims[idx])
                    same_lang_bonus = 0.08 if m["originalLanguage"] == seed_movie["originalLanguage"] else 0.0
                    row_arr = mat[idx + 1].toarray()[0]
                    w = seed_arr * row_arr
                    top_i = w.argsort()[::-1][:4]
                    common = [str(feat[i]) for i in top_i if w[i] > 0]
                    score = (sim_score + same_lang_bonus) * 100 + m["rating"] * 2.0
                    pct = min(98.0, max(58.0, round(58.0 + (sim_score + same_lang_bonus) * 120.0 + (m["rating"] - 6.0) * 2.5, 1)))
                    shared_genres = [g for g in m["genres"] if g in seed_movie["genres"]]
                    explanation = (
                        f"Similar to {seed_movie['title']} ({seed_movie['year']}) — "
                        f"shares {', '.join(shared_genres[:2]) or 'tone'}"
                        + (f" & {m['languageLabel']} cinema" if m["originalLanguage"] == seed_movie["originalLanguage"] else "")
                        + (f"; TF-IDF overlap on {', '.join(common[:3])}." if common else ".")
                    )
                    ranked.append((score, {
                        **m,
                        "matchPercentage": pct,
                        "commonTerms": common or [g.lower() for g in shared_genres[:3]],
                        "explanation": explanation,
                        "source": "live-api",
                    }))
                ranked.sort(key=lambda t: t[0], reverse=True)
                return {
                    "results": [r[1] for r in ranked[:top_n]],
                    "source": "live-api",
                    "detectedSignals": detected_signals,
                    "message": f"Matched {len(ranked)} films similar to “{seed_movie['title']}” using TMDB + TF-IDF cosine ranking.",
                }
        except Exception as exc:
            print(f"[DISCOVER] Similar-to error: {exc}")

    # 2) Detect language / industry intent
    detected_langs: list[str] = []
    if language and language != "All":
        detected_langs = [language.lower()]
        detected_signals.append(f"Language: {get_language_label(language)}")
    elif industry and industry != "All" and industry in INDUSTRY_LANG_MAP:
        detected_langs = INDUSTRY_LANG_MAP[industry]
        detected_signals.append(f"Industry: {industry}")
    else:
        for kws, lang_code, label in NLP_LANGUAGE_PATTERNS:
            if any(re.search(rf"\b{re.escape(kw)}\b", lower_q) for kw in kws):
                detected_langs.append(lang_code)
                detected_signals.append(f"Language: {label}")
                break

    # 3) Detect genre intent
    detected_genre_ids: list[int] = []
    if genre and genre != "All" and genre in _GENRE_NAME_TO_ID:
        detected_genre_ids.append(_GENRE_NAME_TO_ID[genre])
        detected_signals.append(f"Genre: {genre}")
    else:
        for kws, gid, label in NLP_GENRE_PATTERNS:
            if any(kw in lower_q for kw in kws):
                if gid not in detected_genre_ids:
                    detected_genre_ids.append(gid)
                    detected_signals.append(f"Genre: {label}")

    if mood and mood != "All":
        detected_signals.append(f"Mood: {mood}")
        if not detected_genre_ids and mood in MOOD_TO_GENRE_IDS:
            detected_genre_ids.extend(MOOD_TO_GENRE_IDS[mood][:2])

    # 4) Query TMDB Discover with accurate language & genre filters
    candidates: list[dict[str, Any]] = []
    min_votes = 12 if any(l in ("bn", "mr", "pa", "kn", "ml") for l in detected_langs) else 45
    if detected_langs:
        min_votes = min(min_votes, 30)

    discover_params: dict[str, Any] = {
        "include_adult": "false",
        "sort_by": "vote_average.desc" if any(w in lower_q for w in ["best", "top", "great", "highest", "classic", "underrated"]) else "popularity.desc",
        "vote_count.gte": min_votes,
        "page": 1,
    }
    if detected_langs:
        discover_params["with_original_language"] = "|".join(detected_langs)
    if detected_genre_ids:
        discover_params["with_genres"] = ",".join(str(g) for g in detected_genre_ids[:2])
    if min_rating > 0:
        discover_params["vote_average.gte"] = min_rating

    candidates.extend(safe_discover(discover_params, min_votes=min_votes, require_poster=True, limit=25))

    # Broaden genres with OR if intersection had fewer than 8 titles
    if len(candidates) < 8 and len(detected_genre_ids) >= 2:
        discover_params["with_genres"] = "|".join(str(g) for g in detected_genre_ids[:2])
        candidates.extend(safe_discover(discover_params, min_votes=min_votes, require_poster=True, limit=25))

    # Add top-rated fallback for that exact language so regional pools stay rich
    if detected_langs and len(candidates) < 12:
        fallback_params = {
            "with_original_language": "|".join(detected_langs),
            "sort_by": "vote_count.desc",
            "vote_count.gte": max(8, min_votes // 2),
            "page": 1,
        }
        candidates.extend(safe_discover(fallback_params, min_votes=max(5, min_votes // 2), require_poster=True, limit=20))

    candidates = dedupe_movies(candidates, min_votes=5, require_poster=True)

    # Apply explicit user filters strictly
    if language and language != "All":
        candidates = [m for m in candidates if m["originalLanguage"] == language.lower()]
    if industry and industry != "All":
        candidates = [m for m in candidates if m["industry"].lower() == industry.lower()]
    if genre and genre != "All":
        candidates = [m for m in candidates if genre in m["genres"]]
    if mood and mood != "All":
        mood_hits = [m for m in candidates if mood in m["moods"]]
        if mood_hits:
            candidates = mood_hits

    if not candidates:
        return {
            "results": [],
            "source": "live-api",
            "detectedSignals": detected_signals,
            "message": "No TMDB movies matched those exact filters. Try relaxing the mood or genre.",
        }

    # 5) Real TF-IDF + cosine similarity ranking across candidate pool
    corpus = [
        f"{m['title']} {m['languageLabel']} {m['industry']} {' '.join(m['genres'])} {m['overview']} {' '.join(m['moods'])} {m['keywords']}"
        for m in candidates
    ]
    vec = TfidfVectorizer(max_features=4000, stop_words="english", ngram_range=(1, 2))
    mat = vec.fit_transform(corpus)
    feat = vec.get_feature_names_out()

    expanded = clean_query
    if "mind-bending" in lower_q or "mind bending" in lower_q:
        expanded += " time dream reality mystery twist memory simulation future"
    if "emotional" in lower_q:
        expanded += " family love hope sacrifice loss human heart relationship"
    if "psychological" in lower_q:
        expanded += " thriller mind obsession murder detective twist paranoia"

    q_vec = vec.transform([expanded]) if expanded.strip() else None
    sims = cosine_similarity(q_vec, mat)[0] if q_vec is not None else [0.0] * len(candidates)
    q_arr = q_vec.toarray()[0] if q_vec is not None else None

    ranked = []
    for idx, m in enumerate(candidates):
        sim_score = float(sims[idx])
        combined = sim_score * 90.0 + m["rating"] * 3.0 + min(m.get("popularity", 0.0) * 0.04, 6.0)
        match_pct = min(98.0, max(58.0, round(58.0 + sim_score * 115.0 + (m["rating"] - 6.0) * 3.2, 1)))

        common_terms: list[str] = []
        if q_arr is not None:
            w = mat[idx].toarray()[0] * q_arr
            top_i = w.argsort()[::-1][:4]
            common_terms = [str(feat[i]) for i in top_i if w[i] > 0]

        parts = [f"{m['languageLabel']} ({m['industry']})"]
        if common_terms:
            parts.append(f"TF-IDF overlap on {', '.join(common_terms[:3])}")
        if m["rating"] >= 7.8:
            parts.append(f"acclaimed {m['rating']}/10 rating")

        ranked.append((combined, {
            **m,
            "matchPercentage": match_pct,
            "commonTerms": common_terms,
            "explanation": f"Live TMDB + TF-IDF match — {'; '.join(parts)}.",
            "source": "live-api",
        }))

    ranked.sort(key=lambda item: item[0], reverse=True)
    return {
        "results": [item[1] for item in ranked[:top_n]],
        "source": "live-api",
        "detectedSignals": detected_signals,
        "message": f"Ranked live across {len(candidates)} TMDB candidates using TF-IDF cosine similarity.",
    }


# ---------------------------------------------------------------------------
# HTTP Server
# ---------------------------------------------------------------------------
class ApiHandler(BaseHTTPRequestHandler):
    def log_message(self, format: str, *args: Any) -> None:  # noqa: A002
        print(f"[API] {format % args}", flush=True)

    def _send_json(self, code: int, payload: dict[str, Any]) -> None:
        body = json.dumps(payload, ensure_ascii=False).encode("utf-8")
        self.send_response(code)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Access-Control-Allow-Methods", "GET, POST, OPTIONS")
        self.send_header("Access-Control-Allow-Headers", "Content-Type")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def do_OPTIONS(self) -> None:
        self._send_json(200, {"ok": True})

    def do_GET(self) -> None:
        parsed = urlparse(self.path)
        path = parsed.path.rstrip("/")
        qs = parse_qs(parsed.query)

        try:
            if path == "/api/health":
                return self._send_json(200, {
                    "status": "ok",
                    "tmdbEnabled": tmdb_enabled(),
                    "authEnabled": False,
                    "recommenderEngine": "TMDB Live + TF-IDF Cosine Similarity",
                    "industries": list(INDUSTRY_LANG_MAP.keys()),
                })

            if path == "/api/home":
                return self._send_json(200, build_home_payload())

            if path == "/api/bollywood":
                return self._send_json(200, build_bollywood_payload())

            if path == "/api/explore":
                return self._send_json(200, build_explore_payload(qs))

            if path == "/api/movies":
                payload = build_home_payload()
                return self._send_json(200, {"movies": payload["movies"], "source": "live-api"})

            if path.startswith("/api/movies/"):
                parts = path.split("/")
                movie_id = int(parts[3])

                if len(parts) == 5 and parts[4] == "similar":
                    top_n = int((qs.get("top_n") or ["6"])[0])
                    data = tmdb_get(f"/movie/{movie_id}", {"append_to_response": "recommendations,similar,keywords"})
                    recs_raw = (data.get("recommendations") or {}).get("results") or (data.get("similar") or {}).get("results") or []
                    movies = dedupe_movies([normalize_tmdb_movie(x) for x in recs_raw], min_votes=10)[:top_n]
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
                    return self._send_json(200, {"results": results, "source": "live-api"})

                raw_movie = tmdb_get(f"/movie/{movie_id}", {"append_to_response": "credits,keywords"})
                return self._send_json(200, {"movie": normalize_tmdb_movie(raw_movie, detailed=True), "source": "live-api"})

            if path == "/api/search":
                q = (qs.get("q") or [""])[0].strip()
                if not q:
                    return self._send_json(200, {"results": [], "source": "live-api"})
                raw = tmdb_get("/search/movie", {"query": q, "include_adult": "false", "page": 1}).get("results", [])
                results = dedupe_movies([normalize_tmdb_movie(x) for x in raw], min_votes=0, require_poster=False)
                return self._send_json(200, {"results": results, "source": "live-api"})

            return self._send_json(404, {"error": "Endpoint not found"})
        except urllib.error.HTTPError as exc:
            return self._send_json(exc.code, {"error": f"TMDB HTTP {exc.code}: {exc.reason}"})
        except Exception as exc:
            return self._send_json(500, {"error": str(exc)})

    def do_POST(self) -> None:
        parsed = urlparse(self.path)
        path = parsed.path.rstrip("/")

        if path == "/api/discover":
            length = int(self.headers.get("Content-Length") or "0")
            raw = self.rfile.read(length) if length > 0 else b"{}"
            try:
                body = json.loads(raw.decode("utf-8"))
            except json.JSONDecodeError:
                return self._send_json(400, {"error": "Invalid JSON body"})
            try:
                result = hybrid_discover(
                    query=str(body.get("query", "")),
                    mood=str(body.get("mood", "All")),
                    genre=str(body.get("genre", "All")),
                    language=str(body.get("language", "All")),
                    industry=str(body.get("industry", "All")),
                    min_rating=float(body.get("minRating", 0.0)),
                    top_n=int(body.get("topN", 9)),
                )
                return self._send_json(200, result)
            except Exception as exc:
                return self._send_json(500, {"error": str(exc)})

        if path in ("/api/auth/login", "/api/auth/register"):
            return self._send_json(501, {"error": "Authentication is not configured in the CineVerse API."})

        return self._send_json(404, {"error": "Endpoint not found"})


def main() -> None:
    port = int(os.environ.get("PORT", "8000"))
    server = ThreadingHTTPServer(("127.0.0.1", port), ApiHandler)
    status = "TMDB LIVE" if tmdb_enabled() else "OFFLINE (no TMDB_API_KEY)"
    print(f"CineVerse AI API server (Phase 3) running on http://127.0.0.1:{port} [{status}]", flush=True)
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        pass
    finally:
        server.server_close()


if __name__ == "__main__":
    main()

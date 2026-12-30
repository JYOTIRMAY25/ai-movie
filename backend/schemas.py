"""Pydantic v2 request and response validation schemas."""

from __future__ import annotations

from datetime import datetime
from typing import Literal

from pydantic import BaseModel, ConfigDict, EmailStr, Field, field_validator

ALLOWED_COLLECTIONS = ("Saved", "Favorites", "Tonight", "Rewatch")
ALLOWED_STATUSES = ("unwatched", "watched")


# ---------------------------------------------------------------------------
# Auth schemas
# ---------------------------------------------------------------------------
class RegisterRequest(BaseModel):
    name: str = Field(..., min_length=2, max_length=120)
    email: EmailStr
    password: str = Field(..., min_length=8, max_length=128)

    @field_validator("name")
    @classmethod
    def clean_name(cls, v: str) -> str:
        s = v.strip()
        if len(s) < 2:
            raise ValueError("Name must be at least 2 characters.")
        return s

    @field_validator("email")
    @classmethod
    def normalize_email(cls, v: EmailStr) -> str:
        return str(v).strip().lower()


class LoginRequest(BaseModel):
    email: EmailStr
    password: str = Field(..., min_length=1, max_length=128)

    @field_validator("email")
    @classmethod
    def normalize_email(cls, v: EmailStr) -> str:
        return str(v).strip().lower()


class PreferenceResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    preferred_languages: list[str] = Field(default_factory=list)
    preferred_genres: list[str] = Field(default_factory=list)
    preferred_industries: list[str] = Field(default_factory=list)
    updated_at: datetime | None = None


class UserResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    name: str
    email: str
    is_active: bool
    created_at: datetime
    watchlist_count: int = 0
    ratings_count: int = 0
    preferences: PreferenceResponse | None = None


class AuthResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    expires_in: int
    user: UserResponse


# ---------------------------------------------------------------------------
# Watchlist schemas
# ---------------------------------------------------------------------------
class WatchlistCreateRequest(BaseModel):
    movie_id: int = Field(..., gt=0)
    movie_title: str = Field(..., min_length=1, max_length=300)
    poster_url: str = Field(default="", max_length=500)
    release_year: int = Field(default=0, ge=0, le=2100)
    tmdb_rating: float = Field(default=0.0, ge=0.0, le=10.0)
    runtime: int = Field(default=0, ge=0, le=1000)
    original_language: str = Field(default="", max_length=12)
    language_label: str = Field(default="", max_length=60)
    industry: str = Field(default="", max_length=40)
    genres: list[str] = Field(default_factory=list)
    collection: Literal["Saved", "Favorites", "Tonight", "Rewatch"] = "Saved"
    status: Literal["unwatched", "watched"] = "unwatched"


class WatchlistUpdateRequest(BaseModel):
    collection: Literal["Saved", "Favorites", "Tonight", "Rewatch"] | None = None
    status: Literal["unwatched", "watched"] | None = None


class WatchlistItemResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    movie_id: int
    movie_title: str
    poster_url: str
    release_year: int
    tmdb_rating: float
    runtime: int
    original_language: str
    language_label: str
    industry: str
    genres: list[str]
    collection: str
    status: str
    added_at: datetime


# ---------------------------------------------------------------------------
# Ratings & Reviews schemas
# ---------------------------------------------------------------------------
class RatingCreateRequest(BaseModel):
    movie_title: str = Field(..., min_length=1, max_length=300)
    poster_url: str = Field(default="", max_length=500)
    rating: int = Field(..., ge=1, le=10)
    review_text: str | None = Field(default=None, max_length=2500)

    @field_validator("review_text")
    @classmethod
    def clean_review(cls, v: str | None) -> str | None:
        if v is None:
            return None
        s = v.strip()
        return s if s else None


class RatingUpdateRequest(BaseModel):
    rating: int | None = Field(default=None, ge=1, le=10)
    review_text: str | None = Field(default=None, max_length=2500)

    @field_validator("review_text")
    @classmethod
    def clean_review(cls, v: str | None) -> str | None:
        if v is None:
            return None
        s = v.strip()
        return s if s else None


class RatingResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    movie_id: int
    movie_title: str
    poster_url: str
    rating: int
    review_text: str | None
    created_at: datetime
    updated_at: datetime


# ---------------------------------------------------------------------------
# Preferences schemas
# ---------------------------------------------------------------------------
class PreferencesUpdateRequest(BaseModel):
    preferred_languages: list[str] = Field(default_factory=list, max_length=20)
    preferred_genres: list[str] = Field(default_factory=list, max_length=20)
    preferred_industries: list[str] = Field(default_factory=list, max_length=10)


# ---------------------------------------------------------------------------
# Discovery schema
# ---------------------------------------------------------------------------
class DiscoverRequest(BaseModel):
    query: str = Field(default="", max_length=500)
    mood: str = Field(default="All", max_length=60)
    genre: str = Field(default="All", max_length=60)
    language: str = Field(default="All", max_length=20)
    industry: str = Field(default="All", max_length=40)
    minRating: float = Field(default=0.0, ge=0.0, le=10.0)
    topN: int = Field(default=9, ge=1, le=24)

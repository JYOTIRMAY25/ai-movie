"""Initial CineVerse AI Phase 4 schema: users, watchlists, movie_ratings, user_preferences, revoked_tokens.

Revision ID: 0001_initial_schema
Revises:
Create Date: 2026-12-30
"""
from __future__ import annotations

from typing import Sequence, Union

import sqlalchemy as sa
from alembic import op

revision: str = "0001_initial_schema"
down_revision: Union[str, None] = None
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.create_table(
        "users",
        sa.Column("id", sa.Integer(), primary_key=True, nullable=False),
        sa.Column("name", sa.String(length=120), nullable=False),
        sa.Column("email", sa.String(length=255), nullable=False),
        sa.Column("password_hash", sa.String(length=255), nullable=False),
        sa.Column("is_active", sa.Boolean(), nullable=False, server_default=sa.true()),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("updated_at", sa.DateTime(timezone=True), nullable=False),
    )
    op.create_index("ix_users_id", "users", ["id"])
    op.create_index("ix_users_email", "users", ["email"], unique=True)

    op.create_table(
        "watchlists",
        sa.Column("id", sa.Integer(), primary_key=True, nullable=False),
        sa.Column("user_id", sa.Integer(), sa.ForeignKey("users.id", ondelete="CASCADE"), nullable=False),
        sa.Column("movie_id", sa.Integer(), nullable=False),
        sa.Column("movie_title", sa.String(length=300), nullable=False),
        sa.Column("poster_url", sa.String(length=500), nullable=False, server_default=""),
        sa.Column("release_year", sa.Integer(), nullable=False, server_default="0"),
        sa.Column("tmdb_rating", sa.Float(), nullable=False, server_default="0"),
        sa.Column("runtime", sa.Integer(), nullable=False, server_default="0"),
        sa.Column("original_language", sa.String(length=12), nullable=False, server_default=""),
        sa.Column("language_label", sa.String(length=60), nullable=False, server_default=""),
        sa.Column("industry", sa.String(length=40), nullable=False, server_default=""),
        sa.Column("genres", sa.JSON(), nullable=False),
        sa.Column("collection", sa.String(length=40), nullable=False, server_default="Saved"),
        sa.Column("status", sa.String(length=20), nullable=False, server_default="unwatched"),
        sa.Column("added_at", sa.DateTime(timezone=True), nullable=False),
        sa.UniqueConstraint("user_id", "movie_id", name="uq_watchlist_user_movie"),
    )
    op.create_index("ix_watchlists_id", "watchlists", ["id"])
    op.create_index("ix_watchlists_user_id", "watchlists", ["user_id"])
    op.create_index("ix_watchlists_movie_id", "watchlists", ["movie_id"])

    op.create_table(
        "movie_ratings",
        sa.Column("id", sa.Integer(), primary_key=True, nullable=False),
        sa.Column("user_id", sa.Integer(), sa.ForeignKey("users.id", ondelete="CASCADE"), nullable=False),
        sa.Column("movie_id", sa.Integer(), nullable=False),
        sa.Column("movie_title", sa.String(length=300), nullable=False),
        sa.Column("poster_url", sa.String(length=500), nullable=False, server_default=""),
        sa.Column("rating", sa.Integer(), nullable=False),
        sa.Column("review_text", sa.Text(), nullable=True),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("updated_at", sa.DateTime(timezone=True), nullable=False),
        sa.UniqueConstraint("user_id", "movie_id", name="uq_rating_user_movie"),
        sa.CheckConstraint("rating >= 1 AND rating <= 10", name="ck_rating_range_1_10"),
    )
    op.create_index("ix_movie_ratings_id", "movie_ratings", ["id"])
    op.create_index("ix_movie_ratings_user_id", "movie_ratings", ["user_id"])
    op.create_index("ix_movie_ratings_movie_id", "movie_ratings", ["movie_id"])

    op.create_table(
        "user_preferences",
        sa.Column("id", sa.Integer(), primary_key=True, nullable=False),
        sa.Column("user_id", sa.Integer(), sa.ForeignKey("users.id", ondelete="CASCADE"), nullable=False, unique=True),
        sa.Column("preferred_languages", sa.JSON(), nullable=False),
        sa.Column("preferred_genres", sa.JSON(), nullable=False),
        sa.Column("preferred_industries", sa.JSON(), nullable=False),
        sa.Column("updated_at", sa.DateTime(timezone=True), nullable=False),
    )
    op.create_index("ix_user_preferences_id", "user_preferences", ["id"])
    op.create_index("ix_user_preferences_user_id", "user_preferences", ["user_id"], unique=True)

    op.create_table(
        "revoked_tokens",
        sa.Column("id", sa.Integer(), primary_key=True, nullable=False),
        sa.Column("jti", sa.String(length=64), nullable=False),
        sa.Column("expires_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("revoked_at", sa.DateTime(timezone=True), nullable=False),
    )
    op.create_index("ix_revoked_tokens_jti", "revoked_tokens", ["jti"], unique=True)
    op.create_index("ix_revoked_tokens_expires_at", "revoked_tokens", ["expires_at"])


def downgrade() -> None:
    op.drop_table("revoked_tokens")
    op.drop_table("user_preferences")
    op.drop_table("movie_ratings")
    op.drop_table("watchlists")
    op.drop_table("users")

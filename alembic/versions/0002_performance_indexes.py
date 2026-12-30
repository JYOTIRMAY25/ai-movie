"""Add composite performance indexes for user-scoped queries.

Revision ID: 0002_performance_indexes
Revises: 0001_initial_schema
Create Date: 2026-12-30
"""
from __future__ import annotations

from typing import Sequence, Union

from alembic import op

revision: str = "0002_performance_indexes"
down_revision: Union[str, None] = "0001_initial_schema"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.create_index("ix_watchlists_user_added_at", "watchlists", ["user_id", "added_at"])
    op.create_index("ix_watchlists_user_status", "watchlists", ["user_id", "status"])
    op.create_index("ix_movie_ratings_user_updated_at", "movie_ratings", ["user_id", "updated_at"])


def downgrade() -> None:
    op.drop_index("ix_movie_ratings_user_updated_at", table_name="movie_ratings")
    op.drop_index("ix_watchlists_user_status", table_name="watchlists")
    op.drop_index("ix_watchlists_user_added_at", table_name="watchlists")

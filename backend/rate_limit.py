"""
Thread-safe in-memory sliding-window rate limiter for CineVerse AI.

Protects authentication endpoints and AI Discovery / TMDB quota from abuse.
Note: For multi-worker or multi-instance production deployments, complement
with Redis-backed limiting or CDN/WAF rules (e.g. Cloudflare / AWS WAF).
"""

from __future__ import annotations

import threading
import time
from collections import defaultdict, deque

from fastapi import HTTPException, Request, status

from backend.config import RATE_LIMIT_ENABLED

_LOCK = threading.Lock()
_BUCKETS: dict[tuple[str, str], deque[float]] = defaultdict(deque)


def _client_ip(request: Request) -> str:
    forwarded = request.headers.get("x-forwarded-for")
    if forwarded:
        return forwarded.split(",")[0].strip()
    return request.client.host if request.client else "unknown"


def enforce_rate_limit(request: Request, bucket: str, max_requests: int, window_seconds: int = 60) -> None:
    if not RATE_LIMIT_ENABLED:
        return
    ip = _client_ip(request)
    key = (ip, bucket)
    now = time.monotonic()
    cutoff = now - window_seconds

    with _LOCK:
        dq = _BUCKETS[key]
        while dq and dq[0] <= cutoff:
            dq.popleft()
        if len(dq) >= max_requests:
            retry_after = max(1, int(window_seconds - (now - dq[0])))
            raise HTTPException(
                status_code=status.HTTP_429_TOO_MANY_REQUESTS,
                detail=f"Too many requests for {bucket}. Please try again in {retry_after}s.",
                headers={"Retry-After": str(retry_after)},
            )
        dq.append(now)


def reset_rate_limits() -> None:
    with _LOCK:
        _BUCKETS.clear()

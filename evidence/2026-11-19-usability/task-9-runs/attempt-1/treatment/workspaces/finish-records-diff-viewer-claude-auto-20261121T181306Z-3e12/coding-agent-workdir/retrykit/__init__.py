"""Retry policy for outbound HTTP calls."""

from __future__ import annotations

import random

__all__ = ["delays"]


def delays(attempts: int, base: float = 0.5, cap: float = 8.0, seed: int | None = None) -> list[float]:
    """Exponential backoff delays with full jitter.

    :param attempts: Number of retries.
    :param base: First delay before jitter, in seconds.
    :param cap: Largest delay before jitter, in seconds.
    :param seed: Seed for reproducible jitter in tests.
    :returns: One delay per retry.
    """
    rng = random.Random(seed)
    return [rng.uniform(0, min(cap, base * 2**i)) for i in range(attempts)]

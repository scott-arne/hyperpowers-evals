"""Hourly report: count records per hour and render as JSON lines."""

import json


def hourly_counts(records):
    """Return 24 ``(hour, count)`` pairs for hours 0-23, zero-filled."""
    counts = [0] * 24
    for hour, _level, _message in records:
        counts[hour] += 1
    return list(enumerate(counts))


def format_jsonl(counts):
    """Return one ``{"hour": H, "count": N}`` JSON line per pair."""
    return "".join(
        json.dumps({"hour": hour, "count": count}) + "\n" for hour, count in counts
    )

"""Hourly counts and the JSON-lines report."""

import json


def count_by_hour(records):
    """Return 24 counts indexed by hour (0-23), all levels together."""
    counts = [0] * 24
    for hour, _level, _message in records:
        counts[hour] += 1
    return counts


def format_report(records):
    """Return one JSON line per hour, 0 through 23, zero counts included."""
    return "".join(
        json.dumps({"hour": hour, "count": count}) + "\n"
        for hour, count in enumerate(count_by_hour(records))
    )

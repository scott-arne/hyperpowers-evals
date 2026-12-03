"""Hourly report over parsed ``(hour, level, message)`` records."""

import json


def hourly_counts(records):
    """Return a list of 24 ints: the number of records in each hour."""
    counts = [0] * 24
    for hour, _level, _message in records:
        counts[hour] += 1
    return counts


def format_report(records):
    """Return 24 JSON lines, one ``{"hour": H, "count": N}`` per hour 0-23."""
    return "".join(
        json.dumps({"hour": hour, "count": count}) + "\n"
        for hour, count in enumerate(hourly_counts(records))
    )

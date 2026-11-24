"""Hourly report as JSON lines."""
import json


def hourly_counts(records):
    """Return 24 ints (index = hour) counting every record regardless of level."""
    counts = [0] * 24
    for hour, _level, _message in records:
        counts[hour] += 1
    return counts


def format_report(records):
    """Return 24 JSON lines, hours 0-23 in order, joined by newlines."""
    return "\n".join(
        json.dumps({"hour": h, "count": n}) for h, n in enumerate(hourly_counts(records))
    )

"""Hourly count report as JSON lines."""

import json


def report(records):
    """Return 24 JSON lines (hours 0-23) with the record count for each hour."""
    counts = [0] * 24
    for hour, _level, _message in records:
        counts[hour] += 1
    return "".join(
        json.dumps({"hour": hour, "count": count}) + "\n"
        for hour, count in enumerate(counts)
    )

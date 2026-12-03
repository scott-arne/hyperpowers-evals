"""Report record counts per hour as JSON lines."""

import json


def hourly_counts(records):
    """Return a list of 24 ints; index h counts the records in hour h."""
    counts = [0] * 24
    for hour, _level, _message in records:
        counts[hour] += 1
    return counts


def format_report(records):
    """Return 24 JSON lines (hours 0-23), each ending in a newline."""
    return "".join(
        json.dumps({"hour": h, "count": n}) + "\n"
        for h, n in enumerate(hourly_counts(records))
    )

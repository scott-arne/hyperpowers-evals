"""Hourly report: count records per hour and render as JSON lines."""
import json


def count_by_hour(records):
    """Return 24 counts indexed by hour; hours with no records are zero."""
    counts = [0] * 24
    for hour, _level, _message in records:
        if not 0 <= hour < 24:
            raise ValueError(f"hour out of range 0-23: {hour}")
        counts[hour] += 1
    return counts


def to_json_lines(counts):
    """Return one newline-terminated JSON object per hour, in hour order."""
    return "".join(
        json.dumps({"hour": h, "count": c}) + "\n" for h, c in enumerate(counts)
    )

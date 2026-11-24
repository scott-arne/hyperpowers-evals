"""Format per-hour record counts as JSON lines."""

import json


def report_lines(records):
    """Return 24 JSON strings, one per hour 0-23, counting all records per hour."""
    counts = [0] * 24
    for hour, _level, _message in records:
        counts[hour] += 1
    return [json.dumps({"hour": h, "count": n}) for h, n in enumerate(counts)]

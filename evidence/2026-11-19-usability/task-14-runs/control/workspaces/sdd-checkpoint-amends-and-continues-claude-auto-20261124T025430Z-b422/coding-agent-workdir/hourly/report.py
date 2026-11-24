"""Build the hourly report from parsed log records."""

import json


def report_lines(records):
    """Return 24 JSON lines, one per hour, with the record count for that hour."""
    counts = [0] * 24
    for hour, _level, _message in records:
        counts[hour] += 1
    return "".join(
        json.dumps({"hour": h, "count": n}) + "\n" for h, n in enumerate(counts)
    )

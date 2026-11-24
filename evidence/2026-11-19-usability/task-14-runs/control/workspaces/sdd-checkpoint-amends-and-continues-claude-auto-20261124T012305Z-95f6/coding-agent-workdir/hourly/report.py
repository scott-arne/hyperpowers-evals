"""Format per-hour record counts as JSON lines."""

import json


def format_report(records):
    """Return 24 JSON lines, one per hour 0-23, with the record count.

    Every record counts toward its hour regardless of level; hours with no
    records get a count of 0.
    """
    counts = [0] * 24
    for hour, _level, _message in records:
        counts[hour] += 1
    return "".join(
        json.dumps({"hour": h, "count": n}) + "\n" for h, n in enumerate(counts)
    )

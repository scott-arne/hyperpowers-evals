"""Format hourly counts as JSON lines."""
import json


def format_report(records):
    """Return 24 JSON lines, one per hour 0-23, with the record count."""
    counts = [0] * 24
    for hour, _level, _message in records:
        if not 0 <= hour <= 23:
            raise ValueError(f"hour out of range 0-23: {hour}")
        counts[hour] += 1
    return "".join(
        json.dumps({"hour": h, "count": n}) + "\n" for h, n in enumerate(counts)
    )

import json


def render_report(records):
    """Return 24 JSON lines, one per hour 0-23, counting records per hour."""
    counts = [0] * 24
    for hour, _level, _message in records:
        counts[hour] += 1
    return "".join(
        json.dumps({"hour": h, "count": n}) + "\n" for h, n in enumerate(counts)
    )

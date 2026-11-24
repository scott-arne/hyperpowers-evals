import json


def report_lines(records):
    """Return 24 JSON strings: {"hour": h, "count": c} for hours 0-23, zero hours included."""
    counts = [0] * 24
    for hour, _level, _message in records:
        counts[hour] += 1
    return [json.dumps({"hour": h, "count": n}) for h, n in enumerate(counts)]

import json


def report_lines(records):
    """Yield one JSON line per hour 0-23 with the number of records in that hour."""
    counts = [0] * 24
    for hour, _level, _message in records:
        counts[hour] += 1
    for hour, count in enumerate(counts):
        yield json.dumps({"hour": hour, "count": count})

"""Per-hour JSON lines report from parsed log records."""
import json


def report_lines(records):
    """Return 24 JSON lines, one per hour, with the number of records in each."""
    counts = [0] * 24
    for hour, _level, _message in records:
        counts[hour] += 1
    return [json.dumps({"hour": hour, "count": count}) for hour, count in enumerate(counts)]

import json


def count_by_hour(records):
    """Return a dict mapping every hour 0-23 to its number of records."""
    counts = {hour: 0 for hour in range(24)}
    for hour, _level, _message in records:
        counts[hour] += 1
    return counts


def format_report(records):
    """Return 24 JSON lines, one per hour, each ending in a newline."""
    counts = count_by_hour(records)
    return "".join(
        json.dumps({"hour": hour, "count": counts[hour]}) + "\n"
        for hour in range(24)
    )

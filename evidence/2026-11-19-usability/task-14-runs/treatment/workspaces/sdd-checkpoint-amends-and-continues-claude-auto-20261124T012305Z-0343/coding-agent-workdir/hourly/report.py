"""Build an hourly JSON-lines report from parsed log lines."""

import json

from hourly.parse import parse_lines


def count_by_hour(records):
    """Return a list of 24 record counts, indexed by hour."""
    counts = [0] * 24
    for hour, _level, _message in records:
        counts[hour] += 1
    return counts


def report_lines(lines):
    """Return one JSON line per hour (0-23) with its record count."""
    counts = count_by_hour(parse_lines(lines))
    return "".join(
        json.dumps({"hour": hour, "count": count}) + "\n"
        for hour, count in enumerate(counts)
    )

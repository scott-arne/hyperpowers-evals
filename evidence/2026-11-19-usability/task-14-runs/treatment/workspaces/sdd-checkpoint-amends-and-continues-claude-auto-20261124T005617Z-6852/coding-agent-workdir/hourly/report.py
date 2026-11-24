"""Report hourly record counts as JSON lines."""

import json


def hourly_counts(records):
    """Return a list of 24 ints, one per hour 0-23, counting all records.

    Args:
        records: List of (hour, level, message) tuples from parse_lines.

    Returns:
        List of 24 ints, the record count for each hour 0-23.
    """
    counts = [0] * 24
    for hour, _, _ in records:
        counts[hour] += 1
    return counts


def format_report(records):
    """Return a string of 24 JSON lines, one per hour 0-23.

    Args:
        records: List of (hour, level, message) tuples from parse_lines.

    Returns:
        String of exactly 24 lines, each line is json.dumps({"hour": h, "count": n})
        followed by newline. Hours with no records have count 0.
    """
    counts = hourly_counts(records)
    lines = []
    for hour in range(24):
        obj = {"hour": hour, "count": counts[hour]}
        lines.append(json.dumps(obj))
    return "\n".join(lines) + "\n"

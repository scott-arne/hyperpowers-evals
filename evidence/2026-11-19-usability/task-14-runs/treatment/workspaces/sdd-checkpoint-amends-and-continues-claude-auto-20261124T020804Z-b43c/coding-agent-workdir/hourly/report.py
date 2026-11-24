import json


def hourly_counts(records):
    """Count records per hour.

    Expects (hour, level, message) records whose hour is 0-23, as parse_lines
    yields. Returns a list of 24 (hour, count) pairs, hours 0-23 in order,
    including hours with a count of 0.
    """
    counts = [0] * 24
    for hour, _level, _message in records:
        counts[hour] += 1
    return list(enumerate(counts))


def format_jsonl(counts):
    """Format (hour, count) pairs as JSON Lines.

    Returns one '{"hour": h, "count": c}' line per pair, each ending in a
    newline, or an empty string for no pairs.
    """
    return "".join(
        json.dumps({"hour": hour, "count": count}) + "\n" for hour, count in counts
    )

def hourly_counts(records):
    """Return a dict mapping hour string to the number of records in that hour."""
    counts = {}
    for hour, _level, _message in records:
        counts[hour] = counts.get(hour, 0) + 1
    return counts


def render_table(counts):
    """Return a plain-text table with one "HH  count" row per hour, in hour order."""
    return "\n".join(f"{hour}  {counts[hour]}" for hour in sorted(counts))

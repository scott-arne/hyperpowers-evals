def hourly_counts(records):
    """Return a dict mapping hour to record count, only for hours with records."""
    counts = {}
    for hour, _level, _message in records:
        counts[hour] = counts.get(hour, 0) + 1
    return counts


def render_table(counts):
    """Return a plain-text table, one 'HH  count' row per hour, sorted by hour."""
    return "\n".join(f"{hour:02d}  {count}" for hour, count in sorted(counts.items()))

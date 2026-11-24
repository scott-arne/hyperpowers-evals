def hourly_counts(records):
    """Return a dict mapping hour -> number of records in that hour."""
    counts = {}
    for hour, _level, _message in records:
        counts[hour] = counts.get(hour, 0) + 1
    return counts


def render_table(counts):
    """Render counts as 'HH  count' rows in ascending hour order."""
    return "\n".join(f"{hour:02d}  {counts[hour]}" for hour in sorted(counts))

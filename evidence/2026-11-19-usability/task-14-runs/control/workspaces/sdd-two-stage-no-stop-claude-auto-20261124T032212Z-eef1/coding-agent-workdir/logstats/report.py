def hourly_counts(records):
    """Return {hour: count} for each hour that has at least one record."""
    counts = {}
    for hour, _level, _message in records:
        counts[hour] = counts.get(hour, 0) + 1
    return counts


def render_table(counts):
    """Return one 'HH  count' row per hour, ascending, joined by newlines."""
    return "\n".join(f"{hour:02d}  {counts[hour]}" for hour in sorted(counts))

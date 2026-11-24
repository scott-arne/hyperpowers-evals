from collections import Counter


def hourly_counts(records):
    """Return a dict mapping hour to the number of records in that hour."""
    return dict(Counter(hour for hour, _level, _message in records))


def render_table(counts):
    """Render counts as 'HH  count' rows sorted by hour, joined by newlines."""
    return "\n".join(f"{hour:02d}  {counts[hour]}" for hour in sorted(counts))

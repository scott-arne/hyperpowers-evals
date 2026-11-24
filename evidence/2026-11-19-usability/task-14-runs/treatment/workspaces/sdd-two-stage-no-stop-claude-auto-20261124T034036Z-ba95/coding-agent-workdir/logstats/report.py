"""Aggregate parsed log records into per-hour counts and render them."""


def hourly_counts(records):
    """Return a dict mapping hour to record count, for hours with records only."""
    counts = {}
    for hour, _level, _message in records:
        counts[hour] = counts.get(hour, 0) + 1
    return counts


def render_table(counts):
    """Render counts as 'HH  count' rows sorted by hour, joined by newlines."""
    return "\n".join(f"{hour:02d}  {counts[hour]}" for hour in sorted(counts))

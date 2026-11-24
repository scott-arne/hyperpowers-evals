"""Aggregate parsed log records into per-hour counts."""


def hourly_counts(records):
    """Return a dict mapping hour -> number of records in that hour.

    Only hours that have records appear as keys.
    """
    counts = {}
    for hour, _level, _message in records:
        counts[hour] = counts.get(hour, 0) + 1
    return counts


def render_table(counts):
    """Return a plain-text table with one 'HH  count' row per hour, sorted by hour."""
    return "\n".join(f"{hour:02d}  {counts[hour]}" for hour in sorted(counts))

"""Report generation for logstats."""


def hourly_counts(records):
    """Map each hour that has records to its record count.

    records: iterable of (hour, level, message) tuples.
    """
    counts = {}
    for hour, _level, _message in records:
        counts[hour] = counts.get(hour, 0) + 1
    return counts


def render_table(counts):
    """Render counts as plain text, one "HH  count" row per hour, ascending."""
    return "\n".join(f"{hour:02d}  {counts[hour]}" for hour in sorted(counts))

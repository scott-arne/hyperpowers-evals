"""Report helpers that summarise parsed log records."""


def hourly_counts(records):
    """Return {hour: count} for each hour that has at least one record."""
    counts = {}
    for hour, _level, _message in records:
        counts[hour] = counts.get(hour, 0) + 1
    return counts


def render_table(counts):
    """Render {hour: count} as plain-text `HH  count` rows, sorted by hour."""
    return "\n".join(f"{hour:02d}  {count}" for hour, count in sorted(counts.items()))

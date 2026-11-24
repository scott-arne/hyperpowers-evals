def hourly_counts(records):
    """Map each hour that has records to its record count."""
    counts = {}
    for hour, _level, _message in records:
        counts[hour] = counts.get(hour, 0) + 1
    return counts


def render_table(counts):
    """Render counts as plain-text rows, `HH  count`, sorted by hour."""
    return "\n".join(f"{hour:02d}  {counts[hour]}" for hour in sorted(counts))

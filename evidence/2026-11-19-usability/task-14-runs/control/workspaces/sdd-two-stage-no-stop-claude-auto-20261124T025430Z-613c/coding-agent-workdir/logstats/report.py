"""Plain-text rendering of hourly record counts."""

from collections import Counter


def hourly_counts(records):
    """Return {hour: count} for hours that have at least one record."""
    return dict(Counter(hour for hour, _level, _message in records))


def render_table(counts):
    """Render {hour: count} as `HH  count` rows in hour order, newline-joined."""
    return "\n".join(f"{hour:02d}  {counts[hour]}" for hour in sorted(counts))

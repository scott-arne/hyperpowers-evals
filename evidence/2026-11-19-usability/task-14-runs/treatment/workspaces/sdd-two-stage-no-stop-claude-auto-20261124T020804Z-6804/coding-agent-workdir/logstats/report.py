"""Count parsed log records per hour."""

from collections import Counter


def hourly_counts(records):
    """Return a dict mapping hour to the number of records in that hour."""
    return dict(Counter(hour for hour, _level, _message in records))


def render_table(counts):
    """Render counts as plain-text `HH  count` rows sorted by hour."""
    return "\n".join(f"{hour:02d}  {n}" for hour, n in sorted(counts.items()))

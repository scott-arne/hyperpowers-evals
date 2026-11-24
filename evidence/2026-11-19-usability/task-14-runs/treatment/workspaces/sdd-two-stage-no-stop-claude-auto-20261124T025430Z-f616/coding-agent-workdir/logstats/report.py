from collections import Counter


def hourly_counts(records):
    """Return a dict mapping hour -> number of records, only for hours present."""
    return dict(Counter(hour for hour, _level, _message in records))


def render_table(counts):
    """Render counts as 'HH  count' rows sorted by hour, newline-terminated."""
    return "".join(f"{hour:02d}  {count}\n" for hour, count in sorted(counts.items()))

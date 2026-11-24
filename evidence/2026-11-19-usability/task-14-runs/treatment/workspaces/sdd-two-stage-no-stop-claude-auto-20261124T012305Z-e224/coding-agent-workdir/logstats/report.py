from collections import Counter


def hourly_counts(records):
    """Return a dict mapping each hour that has records to its record count."""
    return dict(Counter(hour for hour, _level, _message in records))


def render_table(counts):
    """Render counts as plain text, one "HH  count" row per hour, hour ascending.

    No header. Rows are joined with "\\n" and there is no trailing newline.
    An empty dict returns "".
    """
    return "\n".join(f"{hour:02d}  {counts[hour]}" for hour in sorted(counts))

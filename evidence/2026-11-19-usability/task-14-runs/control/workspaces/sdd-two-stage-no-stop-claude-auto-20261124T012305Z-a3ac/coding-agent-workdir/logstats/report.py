"""Report generation for logstats."""


def hourly_counts(records):
    """Return a dict mapping hour (int) to the number of records in that hour.

    Only hours that have at least one record appear in the result.
    """
    counts = {}
    for hour, _level, _message in records:
        counts[hour] = counts.get(hour, 0) + 1
    return counts


def render_table(counts):
    """Return a plain-text table with one "HH  count" row per hour, ascending.

    Rows are joined with newlines; there is no header or trailing newline.
    """
    return "\n".join(f"{hour:02d}  {counts[hour]}" for hour in sorted(counts))

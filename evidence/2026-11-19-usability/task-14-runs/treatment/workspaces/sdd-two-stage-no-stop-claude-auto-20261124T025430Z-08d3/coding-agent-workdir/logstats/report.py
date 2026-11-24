"""Reporting helpers for logstats."""


def hourly_counts(records):
    """Return a dict mapping hour (int) to the number of records in that hour.

    Hours with no records are absent from the result.
    """
    counts = {}
    for hour, _level, _message in records:
        counts[hour] = counts.get(hour, 0) + 1
    return counts


def render_table(counts):
    """Return a plain-text table with one "HH  count" row per hour, ascending.

    Only hours present in counts get a row. No header, no trailing newline.
    """
    return "\n".join(f"{hour:02d}  {counts[hour]}" for hour in sorted(counts))

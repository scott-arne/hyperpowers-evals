def hourly_counts(records):
    counts = {}
    for hour, _level, _message in records:
        counts[hour] = counts.get(hour, 0) + 1
    return counts


def render_table(counts):
    return "\n".join(f"{hour:02d}  {counts[hour]}" for hour in sorted(counts))

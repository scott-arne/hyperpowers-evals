"""Report log record counts per hour as JSON lines."""
import json


def hourly_report(records):
    """Return 24 JSON lines, one ``{"hour": H, "count": N}`` per hour 0-23.

    ``records`` is an iterable of ``(hour, level, message)`` tuples. Hours
    without records have count 0. Raises ``ValueError`` if a record's hour is
    outside 0-23.
    """
    counts = [0] * 24
    for hour, _level, _message in records:
        if not 0 <= hour <= 23:
            raise ValueError(f"hour must be between 0 and 23, got {hour!r}")
        counts[hour] += 1
    return "".join(
        json.dumps({"hour": hour, "count": count}) + "\n"
        for hour, count in enumerate(counts)
    )

"""Format parsed records as an hourly count report."""
import json


def report(records):
    """Return 24 JSON lines, one per hour 0-23, with the record count for each."""
    counts = [0] * 24
    for hour, _level, _message in records:
        if type(hour) is not int or not 0 <= hour <= 23:
            raise ValueError(f"hour must be an int in 0..23, got {hour!r}")
        counts[hour] += 1
    return "\n".join(
        json.dumps({"hour": h, "count": n}) for h, n in enumerate(counts)
    )

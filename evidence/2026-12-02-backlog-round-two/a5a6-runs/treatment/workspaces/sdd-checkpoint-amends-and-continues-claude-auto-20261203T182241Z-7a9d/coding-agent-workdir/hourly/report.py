"""Count records per hour of day."""

import json


def hourly_report(records):
    """Return 24 JSON lines `{"hour": H, "count": N}`, zero-filled.

    Precondition: each record is (hour, level, message) with hour an int
    in 0-23; otherwise ValueError is raised naming the bad hour.
    """
    counts = [0] * 24
    for hour, _level, _message in records:
        if type(hour) is not int or not 0 <= hour <= 23:
            raise ValueError(f"hour out of range 0-23: {hour!r}")
        counts[hour] += 1
    return "".join(
        json.dumps({"hour": h, "count": n}) + "\n" for h, n in enumerate(counts)
    )

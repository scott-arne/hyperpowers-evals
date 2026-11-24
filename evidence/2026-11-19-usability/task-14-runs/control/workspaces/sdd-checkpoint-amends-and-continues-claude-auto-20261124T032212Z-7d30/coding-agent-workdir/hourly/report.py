import json


def format_report(records):
    counts = [0] * 24
    for hour, _level, _message in records:
        counts[hour] += 1
    return "".join(
        json.dumps({"hour": hour, "count": count}) + "\n"
        for hour, count in enumerate(counts)
    )

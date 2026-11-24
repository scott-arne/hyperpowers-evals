import re

_TIME = re.compile(r"(\d\d):(\d\d)")


def parse_line(line):
    """Parse 'HH:MM level message' into (hour, level, message), or None."""
    parts = line.strip().split(None, 2)
    if len(parts) != 3:
        return None
    m = _TIME.fullmatch(parts[0])
    if not m:
        return None
    hour, minute = int(m.group(1)), int(m.group(2))
    if hour > 23 or minute > 59:
        return None
    return hour, parts[1], parts[2]


def parse_file(path):
    """Return records for every well-formed line in the file, in order."""
    with open(path, encoding="utf-8") as f:
        records = (parse_line(line) for line in f)
        return [r for r in records if r is not None]

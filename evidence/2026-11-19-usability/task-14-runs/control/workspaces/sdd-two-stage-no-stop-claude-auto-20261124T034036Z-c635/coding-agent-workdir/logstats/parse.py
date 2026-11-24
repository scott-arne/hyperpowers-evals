import re

_TIME = re.compile(r"([0-9]{2}):([0-9]{2})")


def parse_line(line):
    """Parse 'HH:MM level message' into (hour, level, message), or None if malformed."""
    parts = line.rstrip("\r\n").split(None, 2)
    if len(parts) != 3:
        return None
    time, level, message = parts
    m = _TIME.fullmatch(time)
    if not m:
        return None
    hour, minute = int(m.group(1)), int(m.group(2))
    if hour > 23 or minute > 59:
        return None
    return (hour, level, message)


def parse_file(path):
    """Return parse_line results for every well-formed line in the file, in order."""
    with open(path, encoding="utf-8", errors="replace") as f:
        return [rec for rec in map(parse_line, f) if rec is not None]

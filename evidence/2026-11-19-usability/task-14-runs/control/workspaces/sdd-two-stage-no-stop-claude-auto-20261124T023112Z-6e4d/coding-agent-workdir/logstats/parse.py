import re

_LINE = re.compile(r"([0-2]\d):([0-5]\d)\s+(\S+)\s+(\S.*)", re.ASCII)


def parse_line(line):
    """Parse 'HH:MM level message' into (hour, level, message), or None."""
    m = _LINE.fullmatch(line.strip())
    if not m:
        return None
    hour = int(m.group(1))
    if hour > 23:
        return None
    return hour, m.group(3), m.group(4)


def parse_file(path):
    """Return records for every well-formed line in the file, in order."""
    with open(path, encoding="utf-8-sig", errors="replace") as f:
        return [r for r in map(parse_line, f) if r is not None]

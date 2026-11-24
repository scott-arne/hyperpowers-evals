import re

_LINE = re.compile(r"([0-9]{2}):([0-9]{2}) (\S+) (.*\S.*)")


def parse_line(line):
    """Parse 'HH:MM level message' into (hour, level, message), or None if malformed."""
    m = _LINE.fullmatch(line.rstrip("\r\n"))
    if not m:
        return None
    hour, minute = int(m.group(1)), int(m.group(2))
    if hour > 23 or minute > 59:
        return None
    return hour, m.group(3), m.group(4)


def parse_file(path):
    """Return parse_line records for every well-formed line in file order, skipping malformed ones."""
    with open(path, encoding="utf-8-sig", errors="replace") as f:
        return [rec for rec in map(parse_line, f) if rec is not None]

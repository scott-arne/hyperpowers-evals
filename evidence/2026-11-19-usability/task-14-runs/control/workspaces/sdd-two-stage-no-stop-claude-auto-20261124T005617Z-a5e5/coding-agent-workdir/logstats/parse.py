"""Parse `HH:MM level message` log lines."""

import re

_LINE = re.compile(r"(\d{2}):(\d{2})\s+(\S+)\s+(\S.*)", re.ASCII)


def parse_line(line):
    """Return (hour, level, message), or None if the line is malformed."""
    m = _LINE.fullmatch(line.strip())
    if m is None:
        return None
    hour, minute = int(m.group(1)), int(m.group(2))
    if hour > 23 or minute > 59:
        return None
    return hour, m.group(3), m.group(4)


def parse_file(path):
    """Return the parsed records of every well-formed line, in file order."""
    with open(path, encoding="utf-8") as f:
        return [rec for rec in map(parse_line, f) if rec is not None]

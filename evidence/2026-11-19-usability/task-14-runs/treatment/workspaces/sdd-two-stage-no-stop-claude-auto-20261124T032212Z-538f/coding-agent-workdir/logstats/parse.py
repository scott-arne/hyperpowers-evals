"""Parse log lines of the form ``HH:MM level message``."""

import re

_LINE_RE = re.compile(r"([01]\d|2[0-3]):[0-5]\d (\S+) (\S.*)")


def parse_line(line):
    """Return (hour, level, message) for a well-formed line, else None."""
    m = _LINE_RE.fullmatch(line.rstrip("\r\n"))
    if m is None:
        return None
    return m.group(1), m.group(2), m.group(3)


def parse_file(path):
    """Return the records of every well-formed line in the file, in order."""
    with open(path, encoding="utf-8-sig", errors="replace") as f:
        return [rec for rec in map(parse_line, f) if rec is not None]

"""Parse ``HH:MM level message`` log lines."""

import re

_LINE = re.compile(r"([01]\d|2[0-3]):[0-5]\d (\S+) (\S.*)")


def parse_line(line):
    """Return ``(hour, level, message)`` or None if the line is malformed."""
    match = _LINE.fullmatch(line.rstrip("\r\n"))
    if match is None:
        return None
    hour, level, message = match.groups()
    return int(hour), level, message


def parse_file(path):
    """Return the parsed records of every well-formed line, in file order."""
    with open(path, encoding="utf-8", errors="replace") as f:
        records = (parse_line(line) for line in f)
        return [r for r in records if r is not None]

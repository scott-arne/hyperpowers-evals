"""Parse log lines of the form ``HH:MM level message``."""

import re

_LINE = re.compile(r"([0-9]{2}):([0-9]{2})\s+(\S+)\s+(.+)", re.ASCII)


def parse_line(line):
    """Return ``(hour, level, message)`` or None if the line is malformed."""
    match = _LINE.fullmatch(line.strip())
    if match is None:
        return None
    hour, minute = int(match.group(1)), int(match.group(2))
    if hour > 23 or minute > 59:
        return None
    return hour, match.group(3), match.group(4)


def parse_file(path):
    """Return the records of all well-formed lines in ``path``, in order."""
    with open(path, encoding="utf-8-sig", errors="replace") as f:
        records = (parse_line(line) for line in f)
        return [record for record in records if record is not None]

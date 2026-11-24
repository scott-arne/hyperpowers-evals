"""Parse log lines of the form ``HH:MM level message``."""

import re

_LINE = re.compile(r"([01]\d|2[0-3]):[0-5]\d (\S+) (\S.*)", re.ASCII)


def parse_line(line):
    """Return ``(hour, level, message)`` or None if the line is malformed."""
    match = _LINE.fullmatch(line.strip())
    if match is None:
        return None
    hour, level, message = match.groups()
    return int(hour), level, message


def parse_file(path):
    """Return the records of all well-formed lines in ``path``, in order."""
    with open(path, encoding="utf-8", errors="replace") as handle:
        records = (parse_line(line) for line in handle)
        return [record for record in records if record is not None]

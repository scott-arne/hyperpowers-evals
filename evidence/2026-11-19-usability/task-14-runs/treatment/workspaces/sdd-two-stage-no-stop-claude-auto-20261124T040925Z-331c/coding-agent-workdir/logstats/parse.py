"""Parse log lines of the form ``HH:MM level message``."""

import re

_LINE = re.compile(r"([0-9]{2}):([0-9]{2}) (\S+) (.*\S)")


def parse_line(line):
    """Return ``(hour, level, message)`` or None if the line is malformed."""
    match = _LINE.fullmatch(line.rstrip("\r\n"))
    if match is None:
        return None
    hour, minute = int(match.group(1)), int(match.group(2))
    if hour > 23 or minute > 59:
        return None
    return hour, match.group(3), match.group(4)


def parse_file(path):
    """Return the records of every well-formed line in ``path``, in order."""
    records = []
    with open(path, encoding="utf-8", errors="replace") as f:
        for line in f:
            record = parse_line(line)
            if record is not None:
                records.append(record)
    return records

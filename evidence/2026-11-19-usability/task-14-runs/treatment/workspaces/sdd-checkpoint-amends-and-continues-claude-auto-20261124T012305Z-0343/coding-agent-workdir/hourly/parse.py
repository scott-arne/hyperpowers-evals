"""Parse log lines of the form ``HH:MM level message``."""

import re

_LINE = re.compile(r"([01]\d|2[0-3]):[0-5]\d (\S+) (\S.*)")


def parse_lines(lines):
    """Return ``(hour, level, message)`` for each well-formed line.

    Malformed lines are skipped.
    """
    records = []
    for line in lines:
        match = _LINE.fullmatch(line.rstrip("\r\n"))
        if match:
            records.append((int(match.group(1)), match.group(2), match.group(3)))
    return records

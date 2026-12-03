"""Parse log lines of the form ``HH:MM level message``."""

import re

_LINE = re.compile(r"([01]\d|2[0-3]):[0-5]\d\s+(\S+)\s+(\S.*)", re.ASCII)


def parse_lines(lines):
    """Return ``(hour, level, message)`` tuples for well-formed lines.

    Malformed lines are skipped.
    """
    records = []
    for line in lines:
        m = _LINE.fullmatch(line.rstrip())
        if m:
            records.append((int(m.group(1)), m.group(2), m.group(3)))
    return records

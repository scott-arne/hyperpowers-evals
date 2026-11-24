"""Parse log lines of the form ``HH:MM level message``."""

import re

_LINE = re.compile(r"([01][0-9]|2[0-3]):[0-5][0-9]\s+(\S+)\s+(\S.*)")


def parse_lines(lines):
    """Return ``(hour, level, message)`` for each well-formed line.

    Malformed lines are skipped; this never raises on a bad line.
    """
    records = []
    for line in lines:
        m = _LINE.fullmatch(line.rstrip())
        if m:
            records.append((int(m.group(1)), m.group(2), m.group(3)))
    return records

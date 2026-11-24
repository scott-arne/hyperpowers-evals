"""Parse log lines of the form ``HH:MM level message``."""

import re

_LINE = re.compile(r"([01]\d|2[0-3]):[0-5]\d (\S+) (\S.*)")


def parse_lines(lines):
    """Return ``(hour, level, message)`` for each well-formed line.

    Malformed lines are skipped, never raised on.
    """
    records = []
    for line in lines:
        m = _LINE.fullmatch(line.rstrip("\r\n"))
        if m:
            message = m.group(3).rstrip()
            if message:
                records.append((int(m.group(1)), m.group(2), message))
    return records

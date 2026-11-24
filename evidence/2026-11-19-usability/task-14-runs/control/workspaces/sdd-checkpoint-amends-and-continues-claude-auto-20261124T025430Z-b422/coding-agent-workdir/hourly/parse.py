"""Parse log lines of the form ``HH:MM level message``."""

import re

_LINE = re.compile(r"([01][0-9]|2[0-3]):[0-5][0-9]\s+(\S+)\s+(\S.*)", re.DOTALL)


def parse_lines(lines):
    """Return ``(hour, level, message)`` for each well-formed line.

    Malformed lines are skipped, never raised on.
    """
    parsed = []
    for line in lines:
        match = _LINE.fullmatch(line.rstrip("\r\n"))
        if match:
            hour, level, message = match.groups()
            parsed.append((int(hour), level, message))
    return parsed

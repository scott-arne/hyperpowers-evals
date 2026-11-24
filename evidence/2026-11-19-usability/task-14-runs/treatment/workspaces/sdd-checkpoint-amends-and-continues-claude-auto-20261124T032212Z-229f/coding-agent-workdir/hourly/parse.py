"""Parse log lines of the form ``HH:MM level message``."""

import re

_LINE = re.compile(r"([01][0-9]|2[0-3]):[0-5][0-9] +(\S+) +(\S.*)")


def parse_lines(lines):
    """Return ``(hour, level, message)`` for each well-formed line.

    Malformed lines are skipped; this never raises on bad input.
    """
    parsed = []
    for line in lines:
        match = _LINE.fullmatch(line.rstrip("\r\n"))
        if match:
            parsed.append((int(match.group(1)), match.group(2), match.group(3)))
    return parsed

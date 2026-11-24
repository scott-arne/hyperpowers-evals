"""Parse `HH:MM level message` log lines."""

import re

_LINE = re.compile(r"([01]\d|2[0-3]):([0-5]\d) (\S+) (.*\S.*)")


def parse_lines(lines):
    """Yield (hour, level, message) for each well-formed line; skip the rest."""
    for line in lines:
        match = _LINE.fullmatch(line.rstrip("\r\n"))
        if match:
            hour, _minute, level, message = match.groups()
            yield int(hour), level, message

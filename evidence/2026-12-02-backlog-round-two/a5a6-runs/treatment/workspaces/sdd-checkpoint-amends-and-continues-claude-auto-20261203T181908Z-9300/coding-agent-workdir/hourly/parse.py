"""Parse `HH:MM level message` log lines."""

import re

_LINE = re.compile(r"(?P<hour>[01]\d|2[0-3]):[0-5]\d (?P<level>\S+) (?P<message>\S.*)")


def parse_lines(lines):
    """Return (hour, level, message) for each well-formed line; skip the rest."""
    records = []
    for line in lines:
        match = _LINE.fullmatch(line.rstrip("\r\n"))
        if match:
            records.append(
                (int(match["hour"]), match["level"], match["message"])
            )
    return records

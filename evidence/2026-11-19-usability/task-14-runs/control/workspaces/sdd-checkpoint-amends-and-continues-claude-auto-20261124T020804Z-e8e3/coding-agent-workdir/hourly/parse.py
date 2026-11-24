"""Parse `HH:MM level message` log lines."""

import re

_LINE = re.compile(r"([01]\d|2[0-3]):([0-5]\d)\s+(\S+)\s+(\S.*)")


def parse_lines(lines):
    """Return (hour, level, message) for each well-formed line; skip the rest."""
    records = []
    for line in lines:
        match = _LINE.fullmatch(line.strip())
        if match:
            hour, _minute, level, message = match.groups()
            records.append((int(hour), level, message))
    return records

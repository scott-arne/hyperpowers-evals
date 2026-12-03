"""Parse ``HH:MM level message`` log lines."""

import re

_LINE = re.compile(
    r"([01][0-9]|2[0-3]):[0-5][0-9][ \t]+(\S+)[ \t]+(\S.*)"
)


def parse_lines(lines):
    """Return (hour, level, message) for each well-formed line.

    Malformed lines are skipped; this never raises on bad input.
    """
    records = []
    for line in lines:
        m = _LINE.fullmatch(line.rstrip("\r\n"))
        if m:
            records.append((int(m.group(1)), m.group(2), m.group(3)))
    return records

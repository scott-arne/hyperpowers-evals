"""Parse `HH:MM level message` log lines."""

import re

_LINE = re.compile(r"([0-9]{2}):([0-9]{2})[ \t]+(\S+)[ \t]+(\S.*?)\s*")


def parse_lines(lines):
    """Return (hour, level, message) tuples; malformed lines are skipped."""
    result = []
    for line in lines:
        m = _LINE.fullmatch(line.rstrip("\r\n"))
        if not m:
            continue
        hour, minute = int(m.group(1)), int(m.group(2))
        if hour > 23 or minute > 59:
            continue
        result.append((hour, m.group(3), m.group(4)))
    return result

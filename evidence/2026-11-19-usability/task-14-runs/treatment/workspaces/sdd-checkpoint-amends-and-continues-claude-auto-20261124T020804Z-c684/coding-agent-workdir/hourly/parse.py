"""Parse log lines of the form 'HH:MM level message'."""
import re

_LINE = re.compile(r"(\d{2}):(\d{2})\s+(\S+)\s+(\S.*)", re.ASCII)


def parse_lines(lines):
    """Return (hour, level, message) for each well-formed line; skip the rest."""
    records = []
    for line in lines:
        m = _LINE.fullmatch(line.rstrip("\r\n").rstrip())
        if not m:
            continue
        hour, minute = int(m.group(1)), int(m.group(2))
        if hour > 23 or minute > 59:
            continue
        records.append((hour, m.group(3), m.group(4)))
    return records

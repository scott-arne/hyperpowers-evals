import re

_LINE = re.compile(r"([01]\d|2[0-3]):[0-5]\d\s+(\S+)\s+(\S.*)")


def parse_lines(lines):
    """Return (hour, level, message) for each well-formed 'HH:MM level message' line."""
    records = []
    for line in lines:
        m = _LINE.fullmatch(line.rstrip("\r\n"))
        if m:
            records.append((int(m.group(1)), m.group(2), m.group(3).rstrip()))
    return records

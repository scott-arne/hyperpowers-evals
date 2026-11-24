"""Parse `HH:MM level message` log lines."""

import re

_LINE = re.compile(r"([0-9]{2}):([0-9]{2}) (\S+) (.*\S)\s*", re.DOTALL)


def parse_line(line):
    """Return (hour, level, message) or None if the line is malformed."""
    m = _LINE.fullmatch(line)
    if m is None:
        return None
    hour, minute = int(m.group(1)), int(m.group(2))
    if hour > 23 or minute > 59:
        return None
    return hour, m.group(3), m.group(4)


def parse_file(path):
    """Return records for every well-formed line in the file, in order."""
    records = []
    with open(path, encoding="utf-8", errors="replace") as f:
        for line in f:
            record = parse_line(line)
            if record is not None:
                records.append(record)
    return records

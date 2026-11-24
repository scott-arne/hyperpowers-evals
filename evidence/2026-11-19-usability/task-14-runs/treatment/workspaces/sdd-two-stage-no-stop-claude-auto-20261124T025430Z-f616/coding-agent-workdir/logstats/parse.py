"""Parse `HH:MM level message` log lines."""

import re

_LINE = re.compile(r"(\d{2}):(\d{2}) (\S+) +(\S.*)", re.ASCII)


def parse_line(line):
    """Return (hour, level, message) or None if the line is malformed."""
    match = _LINE.fullmatch(line.strip())
    if match is None:
        return None
    hour, minute = int(match.group(1)), int(match.group(2))
    if hour > 23 or minute > 59:
        return None
    return hour, match.group(3), match.group(4)


def parse_file(path):
    """Return the parse_line records of every well-formed line, in file order."""
    records = []
    with open(path, "rb") as f:
        for raw in f:
            try:
                line = raw.decode("utf-8")
            except UnicodeDecodeError:
                continue  # an undecodable line is malformed
            record = parse_line(line)
            if record is not None:
                records.append(record)
    return records

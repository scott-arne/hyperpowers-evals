"""Parse `HH:MM level message` log lines."""

import re

_LINE = re.compile(r"([01]\d|2[0-3]):[0-5]\d (\S+) (\S.*)")


def parse_line(line):
    """Return (hour, level, message) for a well-formed line, else None."""
    match = _LINE.fullmatch(line.rstrip("\n"))
    if match is None:
        return None
    hour, level, message = match.groups()
    return int(hour), level, message


def parse_file(path):
    """Return the parsed records of every well-formed line, in file order."""
    with open(path, encoding="utf-8") as f:
        records = (parse_line(line) for line in f)
        return [record for record in records if record is not None]

import re

_LINE = re.compile(r"([01]\d|2[0-3]):[0-5]\d (\S+) (\S.*)")


def parse_lines(lines):
    """Return (hour, level, message) for each well-formed line; skip the rest."""
    records = []
    for line in lines:
        if line.endswith("\n"):
            line = line[:-1]
            if line.endswith("\r"):
                line = line[:-1]
        m = _LINE.fullmatch(line)
        if m:
            records.append((int(line[:2]), m.group(2), m.group(3)))
    return records

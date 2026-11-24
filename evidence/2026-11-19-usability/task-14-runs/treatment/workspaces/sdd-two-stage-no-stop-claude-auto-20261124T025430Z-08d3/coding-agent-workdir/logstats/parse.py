import re

_LINE_RE = re.compile(r"(\d{2}):(\d{2}) (\S+) (.+)")


def parse_line(line):
    """Parse 'HH:MM level message' into (hour, level, message), or None."""
    m = _LINE_RE.fullmatch(line.rstrip("\r\n"))
    if m is None:
        return None
    hour, minute = int(m.group(1)), int(m.group(2))
    if hour > 23 or minute > 59:
        return None
    return hour, m.group(3), m.group(4)


def parse_file(path):
    """Return parse_line records for well-formed lines of path, in order."""
    records = []
    with open(path, encoding="utf-8", errors="replace") as f:
        for line in f:
            record = parse_line(line)
            if record is not None:
                records.append(record)
    return records

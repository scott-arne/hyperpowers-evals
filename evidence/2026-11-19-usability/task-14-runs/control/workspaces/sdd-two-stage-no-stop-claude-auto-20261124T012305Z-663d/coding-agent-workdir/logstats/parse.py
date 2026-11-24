import re

_LINE_RE = re.compile(r"([01]\d|2[0-3]):([0-5]\d) (\S+) (.+)")


def parse_line(line):
    """Parse 'HH:MM level message' into (hour, level, message), or None."""
    match = _LINE_RE.fullmatch(line.rstrip("\r\n"))
    if match is None:
        return None
    hour, _minute, level, message = match.groups()
    return int(hour), level, message


def parse_file(path):
    """Return parsed records for every well-formed line in the file, in order."""
    with open(path, encoding="utf-8", errors="replace") as f:
        records = (parse_line(line) for line in f)
        return [r for r in records if r is not None]

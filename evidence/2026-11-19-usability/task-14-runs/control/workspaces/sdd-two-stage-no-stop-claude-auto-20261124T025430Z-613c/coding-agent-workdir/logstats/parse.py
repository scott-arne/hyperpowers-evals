"""Parsing of `HH:MM level message` log lines."""


def parse_line(line):
    """Return (hour, level, message) for a valid line, or None if malformed."""
    parts = line.rstrip("\r\n").split(None, 2)
    if len(parts) != 3:
        return None
    time, level, message = parts
    hh, sep, mm = time.partition(":")
    if not sep or len(hh) != 2 or len(mm) != 2:
        return None
    if not (hh.isascii() and hh.isdigit() and mm.isascii() and mm.isdigit()):
        return None
    hour, minute = int(hh), int(mm)
    if hour > 23 or minute > 59:
        return None
    return hour, level, message.strip()


def parse_file(path):
    """Return the records of every well-formed line in the file, in order."""
    with open(path, encoding="utf-8", errors="replace") as f:
        records = (parse_line(line) for line in f)
        return [r for r in records if r is not None]

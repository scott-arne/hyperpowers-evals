"""Parse `HH:MM level message` log lines."""


def parse_line(line):
    """Return (hour, level, message) for a well-formed line, else None."""
    parts = line.rstrip("\r\n").split(None, 2)
    if len(parts) != 3:
        return None
    time, level, message = parts
    hh, sep, mm = time.partition(":")
    if not sep or not (hh.isascii() and hh.isdigit() and mm.isascii() and mm.isdigit()):
        return None
    hour, minute = int(hh), int(mm)
    if not (0 <= hour <= 23 and 0 <= minute <= 59):
        return None
    return hour, level, message


def parse_file(path):
    """Return parsed records for every well-formed line in file order."""
    records = []
    with open(path, encoding="utf-8") as f:
        for line in f:
            record = parse_line(line)
            if record is not None:
                records.append(record)
    return records

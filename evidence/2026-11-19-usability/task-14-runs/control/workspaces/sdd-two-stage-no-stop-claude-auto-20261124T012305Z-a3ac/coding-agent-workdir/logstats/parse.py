"""Parse a single log line."""


def parse_line(line):
    """Parse ``HH:MM level message``.

    Returns ``(hour, level, message)`` with hour an int 0-23, or None if the
    line is malformed. A trailing newline is ignored.
    """
    parts = line.rstrip("\r\n").split(" ", 2)
    if len(parts) != 3:
        return None
    time, level, message = parts
    if not level or not message.strip():
        return None
    if len(time) != 5 or time[2] != ":":
        return None
    hh, mm = time[:2], time[3:]
    for field in (hh, mm):
        if not (field.isascii() and field.isdigit()):
            return None
    hour, minute = int(hh), int(mm)
    if hour > 23 or minute > 59:
        return None
    return hour, level, message


def parse_file(path):
    """Return ``parse_line`` records for every well-formed line in ``path``.

    Records are in file order; malformed lines are skipped.
    """
    records = []
    with open(path, encoding="utf-8-sig", errors="replace") as f:
        for line in f:
            record = parse_line(line)
            if record is not None:
                records.append(record)
    return records

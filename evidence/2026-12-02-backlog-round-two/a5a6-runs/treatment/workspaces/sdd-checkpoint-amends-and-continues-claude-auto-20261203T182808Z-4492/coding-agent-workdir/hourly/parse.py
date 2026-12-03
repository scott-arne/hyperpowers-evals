import re

_LINE = re.compile(r"([01][0-9]|2[0-3]):[0-5][0-9]\s+(\S+)\s+(\S.*)")


def parse_lines(lines):
    """Yield (hour, level, message) for each well-formed 'HH:MM level message' line."""
    for line in lines:
        m = _LINE.fullmatch(line.rstrip())
        if m:
            yield int(m.group(1)), m.group(2), m.group(3).rstrip()

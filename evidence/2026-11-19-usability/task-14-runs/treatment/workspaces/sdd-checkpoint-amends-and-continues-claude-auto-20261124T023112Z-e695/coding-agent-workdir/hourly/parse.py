"""Parse log lines of the form ``HH:MM level message``."""

import re

_LINE = re.compile(r"([01][0-9]|2[0-3]):[0-5][0-9] (\S+) (.+)", re.DOTALL)


def parse_lines(lines):
    """Yield (hour, level, message) for each well-formed line; skip the rest."""
    for line in lines:
        m = _LINE.fullmatch(line.rstrip("\r\n"))
        if m:
            yield int(m.group(1)), m.group(2), m.group(3)

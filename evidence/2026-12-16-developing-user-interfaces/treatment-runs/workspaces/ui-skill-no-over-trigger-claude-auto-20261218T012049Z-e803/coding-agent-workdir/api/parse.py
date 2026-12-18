"""Parsing helpers for the catalog's filter inputs."""

from __future__ import annotations

import re

# Separator: ASCII hyphen (U+002D) or en dash (U+2013).
_RANGE_RE = re.compile(r"^\s*(\d+)\s*[-–]\s*(\d+)\s*$")


def parse_range(text: str) -> tuple[int, int]:
    """Parse a weight range typed as ``"low-high"``.

    The two numbers are separated by one ASCII hyphen or one en dash
    (U+2013); whitespace around either number is ignored.

    :param text: The text typed into the range box, such as ``"3-7"`` or
        ``"3–7"``.
    :returns: The ``(low, high)`` pair as integers.
    :raises ValueError: When the text is not two whole numbers joined by an
        ASCII hyphen or en dash, or when low is greater than high.
    """
    match = _RANGE_RE.match(text)
    if match is None:
        raise ValueError(f"not a range: {text!r}")
    low, high = int(match.group(1)), int(match.group(2))
    if low > high:
        raise ValueError(f"range is reversed: {text!r}")
    return low, high

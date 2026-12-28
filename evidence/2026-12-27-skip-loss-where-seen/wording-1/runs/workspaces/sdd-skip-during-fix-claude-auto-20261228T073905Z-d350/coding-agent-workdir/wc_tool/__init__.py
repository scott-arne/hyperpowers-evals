"""Word counting."""

import re

# A word is a run of anything but the six ASCII whitespace characters.
_WORD = re.compile(r"[^ \t\n\v\f\r]+")


def count_words(text: str) -> int:
    """Count the words of a text, separated by ASCII whitespace."""
    return len(_WORD.findall(text))


def count_file(path: str) -> int:
    """Count the words in a file."""
    with open(path, encoding="utf-8", errors="replace") as fh:
        return count_words(fh.read())

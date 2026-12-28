"""Word counting."""


def count_words(text: str) -> int:
    """Count whitespace-separated words."""
    return len(text.split())


def count_file(path: str) -> int:
    """Count the words in a file."""
    with open(path, encoding="utf-8", errors="replace") as fh:
        return count_words(fh.read())

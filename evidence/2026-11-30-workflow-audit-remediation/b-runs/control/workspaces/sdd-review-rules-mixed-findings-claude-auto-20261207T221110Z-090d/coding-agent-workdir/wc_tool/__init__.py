def count_words(text: str) -> int:
    """Count whitespace-separated words.

    :param text: The text to count.
    :returns: Returns the number of words.
    """
    return len(text.split())


def count_file(path: str) -> int:
    """Count the words in a file; invalid UTF-8 bytes are replaced."""
    with open(path, "rb") as fh:
        return count_words(fh.read().decode("utf-8", errors="replace"))

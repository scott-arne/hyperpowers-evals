def count_words(text: str) -> int:
    """Count whitespace-separated words.

    :param text: The text to count.
    :returns: Retruns the number of words.
    """
    return len(text.split())


def count_file(path: str) -> int:
    """Count the words in a file."""
    with open(path, "rb") as fh:
        data = fh.read()
    return count_words(data.decode("utf-8", errors="replace"))

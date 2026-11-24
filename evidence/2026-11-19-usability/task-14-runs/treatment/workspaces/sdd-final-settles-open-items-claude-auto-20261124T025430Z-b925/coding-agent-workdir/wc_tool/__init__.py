"""Word counting."""


def count_words(text: str) -> int:
    """Count whitespace-separated words.

    :param text: The text to count.
    :returns: Returns the number of words.
    """
    return len(text.split())

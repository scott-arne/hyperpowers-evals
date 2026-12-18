"""Word counting utilities for wordtool."""

from wordtool.split import split_words


def count_words(text: str) -> int:
    """
    Count the number of words in text.

    Words are normalized using split_words: split on whitespace, lowercased,
    stripped of .,;:!? from both ends, and empty words are ignored.

    Args:
        text: Input text to count

    Returns:
        Number of words
    """
    return len(split_words(text))

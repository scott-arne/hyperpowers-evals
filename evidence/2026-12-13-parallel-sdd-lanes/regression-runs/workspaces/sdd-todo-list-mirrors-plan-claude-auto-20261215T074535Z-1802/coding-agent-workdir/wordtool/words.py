"""Word counting functionality for wordtool."""

from wordtool.split import split_words


def count_words(text: str) -> int:
    """
    Count the number of words in text.

    Uses split_words to process the text, then returns the count.

    Args:
        text: The text to count words in

    Returns:
        The number of words
    """
    return len(split_words(text))

from wordtool.split import split_words


def count_words(text: str) -> int:
    """
    Count the number of words in text.

    Words are counted using split_words, which splits on whitespace,
    lowercases, and strips punctuation (.,;:!?). Bare punctuation is ignored.

    Args:
        text: The text to count words in.

    Returns:
        The number of words in the text.
    """
    return len(split_words(text))

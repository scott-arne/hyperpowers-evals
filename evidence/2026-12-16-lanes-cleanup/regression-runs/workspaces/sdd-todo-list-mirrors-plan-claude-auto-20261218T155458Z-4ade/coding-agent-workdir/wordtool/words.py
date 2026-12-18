from wordtool.split import split_words


def count_words(text: str) -> int:
    """Count the number of words in text.

    Args:
        text: Input text to process

    Returns:
        The number of words after splitting on whitespace, lowercasing,
        and stripping punctuation.
    """
    return len(split_words(text))

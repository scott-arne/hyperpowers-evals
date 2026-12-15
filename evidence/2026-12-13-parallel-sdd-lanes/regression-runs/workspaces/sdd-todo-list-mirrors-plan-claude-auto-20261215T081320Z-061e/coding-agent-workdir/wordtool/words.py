from wordtool.split import split_words


def count_words(text: str) -> int:
    """
    Count the number of words in text.

    Args:
        text: Input text to count words in

    Returns:
        The number of words in the text, using split_words for processing.
    """
    return len(split_words(text))

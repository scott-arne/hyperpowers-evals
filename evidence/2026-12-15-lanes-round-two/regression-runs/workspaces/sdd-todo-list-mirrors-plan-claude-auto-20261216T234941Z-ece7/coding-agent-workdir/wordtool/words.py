from wordtool.split import split_words


def count_words(text: str) -> int:
    """
    Count the number of words in text.

    Args:
        text: Input text to count words in

    Returns:
        Number of words (after split_words processing)
    """
    return len(split_words(text))

from wordtool.split import split_words


def count_words(text: str) -> int:
    """Count the number of words in the text.

    Args:
        text: The text to count words in.

    Returns:
        The number of words (using split_words to process the text).
    """
    return len(split_words(text))

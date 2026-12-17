from wordtool.split import split_words


def count_words(text: str) -> int:
    """
    Count the number of words in text.

    Uses split_words to split and normalize the text, then returns the count.

    Args:
        text: The input text to count words in

    Returns:
        The number of words in the text
    """
    return len(split_words(text))

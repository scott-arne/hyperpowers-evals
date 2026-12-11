from wordtool.split import split_words


def count_words(text: str) -> int:
    """
    Count the number of words in text.

    Uses split_words to handle word splitting and punctuation stripping.

    Args:
        text: The input text to count words in

    Returns:
        The number of words in the text
    """
    return len(split_words(text))

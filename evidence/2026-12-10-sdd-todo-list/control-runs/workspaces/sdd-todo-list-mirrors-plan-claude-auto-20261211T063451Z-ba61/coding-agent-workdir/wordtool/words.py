from wordtool.split import split_words


def count_words(text: str) -> int:
    """Count the number of words in text.

    Args:
        text: The input text to count words in.

    Returns:
        The number of words, using split_words logic (splits on whitespace,
        lowercases, and strips punctuation).
    """
    return len(split_words(text))

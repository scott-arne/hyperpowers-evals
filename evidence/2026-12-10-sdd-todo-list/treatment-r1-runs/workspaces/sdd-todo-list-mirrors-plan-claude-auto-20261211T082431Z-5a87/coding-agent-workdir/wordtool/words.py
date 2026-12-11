from wordtool.split import split_words


def count_words(text: str) -> int:
    """Count the number of words in the given text.

    Uses split_words to tokenize the text, stripping punctuation and
    normalizing to lowercase, then returns the count of non-empty words.

    Args:
        text: The input text to count words in.

    Returns:
        The number of words in the text.
    """
    return len(split_words(text))

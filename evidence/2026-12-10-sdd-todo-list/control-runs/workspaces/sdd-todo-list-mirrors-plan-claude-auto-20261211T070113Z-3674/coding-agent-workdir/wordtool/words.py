from wordtool.split import split_words


def count_words(text: str) -> int:
    """Count the number of words in the text.

    Uses split_words to tokenize the text, which splits on whitespace,
    lowercases, strips punctuation, and drops empty words.

    Args:
        text: The text to count words in.

    Returns:
        The number of words in the text.
    """
    return len(split_words(text))

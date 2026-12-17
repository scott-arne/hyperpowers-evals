from wordtool.split import split_words


def count_words(text: str) -> int:
    """
    Count the number of words in text.

    Returns the number of words that split_words finds.
    """
    return len(split_words(text))

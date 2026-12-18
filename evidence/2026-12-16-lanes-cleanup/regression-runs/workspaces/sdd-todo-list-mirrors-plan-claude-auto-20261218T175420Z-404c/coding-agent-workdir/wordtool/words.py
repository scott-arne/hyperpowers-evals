from wordtool.split import split_words


def count_words(text: str) -> int:
    """Return the number of words split_words finds in text."""
    return len(split_words(text))

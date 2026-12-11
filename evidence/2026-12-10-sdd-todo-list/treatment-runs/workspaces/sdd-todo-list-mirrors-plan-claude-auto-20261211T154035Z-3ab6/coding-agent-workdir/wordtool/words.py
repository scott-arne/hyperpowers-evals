from wordtool.split import split_words


def count_words(text: str) -> int:
    """Return the number of words in text, as defined by split_words."""
    return len(split_words(text))

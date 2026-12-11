from wordtool.split import split_words


def count_words(text: str) -> int:
    """Count the words in text, as found by split_words."""
    return len(split_words(text))

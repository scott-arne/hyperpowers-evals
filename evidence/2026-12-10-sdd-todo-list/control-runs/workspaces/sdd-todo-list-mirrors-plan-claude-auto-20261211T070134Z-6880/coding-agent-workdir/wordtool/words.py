"""Word counting module for wordtool."""

from wordtool.split import split_words


def count_words(text: str) -> int:
    return len(split_words(text))

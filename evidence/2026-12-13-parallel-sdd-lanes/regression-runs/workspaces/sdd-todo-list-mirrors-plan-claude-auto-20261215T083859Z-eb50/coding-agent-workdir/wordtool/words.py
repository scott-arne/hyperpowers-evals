from wordtool.split import split_words


def count_words(text: str) -> int:
    """
    Counts the number of words in the text using split_words.

    Args:
        text: The input text to count words in

    Returns:
        The number of words in the text
    """
    return len(split_words(text))

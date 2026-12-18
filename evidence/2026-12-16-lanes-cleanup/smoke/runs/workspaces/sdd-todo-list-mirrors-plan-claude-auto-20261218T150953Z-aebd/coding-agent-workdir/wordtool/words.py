from wordtool.split import split_words


def count_words(text: str) -> int:
    """
    Count the number of words in text.

    Args:
        text: The input text to count words in

    Returns:
        The number of words in the text, using the same word-splitting logic
        as split_words (whitespace split, lowercased, punctuation stripped).
    """
    return len(split_words(text))

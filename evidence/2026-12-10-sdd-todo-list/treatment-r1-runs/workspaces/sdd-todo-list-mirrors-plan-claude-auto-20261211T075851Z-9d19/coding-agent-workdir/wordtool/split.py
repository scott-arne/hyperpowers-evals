def split_words(text: str) -> list[str]:
    """
    Split text on whitespace, lowercase each word, and strip punctuation.

    Args:
        text: The text to split

    Returns:
        A list of words, lowercased with .,;:!? stripped from both ends.
        Words that are empty after stripping are dropped.
    """
    words = text.split()
    result = []

    for word in words:
        word = word.lower()
        word = word.strip(".,;:!?")
        if word:
            result.append(word)

    return result

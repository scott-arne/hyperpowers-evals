def split_words(text: str) -> list[str]:
    """
    Split text on whitespace, lowercase, and strip punctuation.

    Words that are empty after stripping punctuation are dropped.

    Args:
        text: The input text to split

    Returns:
        A list of words
    """
    tokens = text.split()
    punctuation = ".,;:!?"
    result = []
    for token in tokens:
        word = token.lower().strip(punctuation)
        if word:
            result.append(word)

    return result

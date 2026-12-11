def split_words(text: str) -> list[str]:
    """Split text on whitespace, lowercase, and strip punctuation.

    Args:
        text: Input text to split.

    Returns:
        List of lowercase words with .,;:!? stripped from both ends.
        Empty words (after stripping) are dropped.
    """
    words = text.split()
    result = []

    for word in words:
        word = word.lower()
        word = word.strip(".,;:!?")
        if word:
            result.append(word)

    return result

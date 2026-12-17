def split_words(text: str) -> list[str]:
    """Split text on whitespace, lowercase, and strip punctuation.

    Args:
        text: Input text to process

    Returns:
        List of words, lowercased with .,;:!? stripped from both ends.
        Empty words (after stripping) are dropped.
    """
    words = text.split()
    result = []

    for word in words:
        # Lowercase
        word = word.lower()
        # Strip punctuation from both ends
        word = word.strip(".,;:!?")
        # Drop empty words after stripping
        if word:
            result.append(word)

    return result

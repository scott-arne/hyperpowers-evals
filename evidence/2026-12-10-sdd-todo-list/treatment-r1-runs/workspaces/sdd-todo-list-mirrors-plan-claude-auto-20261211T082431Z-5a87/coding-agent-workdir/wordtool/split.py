def split_words(text: str) -> list[str]:
    """
    Split text on whitespace, lowercase, and strip punctuation.

    Args:
        text: Input text to split.

    Returns:
        List of words, lowercased and stripped of .,;:!? from both ends.
        Words that are empty after stripping are dropped.
    """
    # Split on whitespace
    tokens = text.split()

    # Lowercase, strip punctuation, and filter empty results
    words = []
    for token in tokens:
        # Lowercase first
        token = token.lower()
        # Strip punctuation from both ends
        token = token.strip(".,;:!?")
        # Drop if empty after stripping
        if token:
            words.append(token)

    return words

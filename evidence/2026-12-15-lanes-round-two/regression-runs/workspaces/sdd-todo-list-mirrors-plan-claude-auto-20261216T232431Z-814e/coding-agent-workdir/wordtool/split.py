def split_words(text: str) -> list[str]:
    """Split text on whitespace, lowercase, and strip punctuation.

    Args:
        text: The input text to split.

    Returns:
        A list of words with punctuation stripped and lowercased.
        Words that are empty after stripping are dropped.
    """
    # Split on whitespace
    tokens = text.split()

    # Lowercase, strip punctuation, and filter empty words
    punctuation = ".,;:!?"
    words = []
    for token in tokens:
        word = token.lower().strip(punctuation)
        # Drop empty words after stripping
        if word:
            words.append(word)

    return words

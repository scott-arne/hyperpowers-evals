def split_words(text: str) -> list[str]:
    """
    Split text on whitespace, lowercase, strip punctuation from ends.

    Args:
        text: Input text to split

    Returns:
        List of words, lowercased with punctuation stripped from ends.
        Words that are empty after stripping are dropped.
    """
    # Split on whitespace
    words = text.split()

    # Lowercase, strip punctuation from ends, and filter empty
    result = []
    punctuation = ".,;:!?"
    for word in words:
        # Lowercase
        word = word.lower()
        # Strip punctuation from both ends
        word = word.strip(punctuation)
        # Keep only non-empty words
        if word:
            result.append(word)

    return result

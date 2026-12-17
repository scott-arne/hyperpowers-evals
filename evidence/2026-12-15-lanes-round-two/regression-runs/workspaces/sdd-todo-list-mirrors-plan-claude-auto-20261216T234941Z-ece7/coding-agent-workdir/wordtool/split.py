def split_words(text: str) -> list[str]:
    """
    Split text on whitespace, lowercase, and strip punctuation.

    Args:
        text: Input text to split

    Returns:
        List of words (lowercase, with punctuation stripped from ends)
        Empty words (after stripping) are dropped
    """
    # Split on whitespace
    words = text.split()

    # Lowercase, strip punctuation, and filter out empty words
    punctuation = ".,;:!?"
    result = []
    for word in words:
        # Lowercase
        word = word.lower()
        # Strip punctuation from both ends
        word = word.strip(punctuation)
        # Only keep non-empty words
        if word:
            result.append(word)

    return result

def split_words(text: str) -> list[str]:
    """
    Split text on whitespace, lowercase, and strip punctuation.

    Args:
        text: The input text to split

    Returns:
        A list of words with punctuation stripped and lowercased.
        Empty words (after stripping punctuation) are dropped.
    """
    if not text:
        return []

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
        # Only add non-empty words
        if word:
            result.append(word)

    return result

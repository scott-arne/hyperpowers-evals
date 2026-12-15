def split_words(text: str) -> list[str]:
    """
    Split text on whitespace, lowercase, and strip punctuation.

    Words that are empty after stripping punctuation are dropped.

    Args:
        text: The input text to split.

    Returns:
        A list of words, lowercased and with punctuation stripped.
    """
    if not text:
        return []

    # Punctuation to strip
    punctuation = ".,;:!?"

    # Split on whitespace and lowercase
    words = text.split()
    words = [word.lower() for word in words]

    # Strip punctuation from both ends
    words = [word.strip(punctuation) for word in words]

    # Drop empty words (those that were only punctuation)
    words = [word for word in words if word]

    return words

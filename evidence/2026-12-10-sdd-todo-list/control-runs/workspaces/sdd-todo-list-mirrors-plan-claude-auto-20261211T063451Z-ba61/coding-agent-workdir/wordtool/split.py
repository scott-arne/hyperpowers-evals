def split_words(text: str) -> list[str]:
    """Split text on whitespace, lowercase, and strip punctuation.

    Args:
        text: The input text to split.

    Returns:
        A list of words, with each word lowercased and stripped of
        the characters '.,;:!?' from both ends. Words that become
        empty after stripping are dropped.
    """
    words = text.split()
    result = []

    for word in words:
        # Lowercase and strip punctuation from both ends
        cleaned = word.lower().strip('.,;:!?')
        # Only add non-empty words
        if cleaned:
            result.append(cleaned)

    return result

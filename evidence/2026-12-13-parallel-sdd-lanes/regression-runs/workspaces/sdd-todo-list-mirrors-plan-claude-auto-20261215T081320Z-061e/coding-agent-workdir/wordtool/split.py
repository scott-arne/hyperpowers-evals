def split_words(text: str) -> list[str]:
    """
    Split text on whitespace, lowercase, and strip punctuation.

    Args:
        text: Input text to split

    Returns:
        List of words, lowercased and stripped of punctuation (.,;:!?).
        Words that become empty after stripping are dropped.
    """
    words = text.split()
    result = []

    for word in words:
        cleaned = word.lower().strip(".,;:!?")
        if cleaned:
            result.append(cleaned)

    return result

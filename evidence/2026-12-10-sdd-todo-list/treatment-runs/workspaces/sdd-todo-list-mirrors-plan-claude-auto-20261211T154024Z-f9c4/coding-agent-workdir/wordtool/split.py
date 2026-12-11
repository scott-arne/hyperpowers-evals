def split_words(text: str) -> list[str]:
    """
    Split text on whitespace, lowercase, and strip punctuation.

    Args:
        text: Input text to split

    Returns:
        List of lowercased words with punctuation stripped.
        Words that are empty after stripping are dropped.
    """
    words = text.split()
    punctuation = ".,;:!?"

    result = []
    for word in words:
        cleaned = word.lower().strip(punctuation)
        if cleaned:
            result.append(cleaned)

    return result

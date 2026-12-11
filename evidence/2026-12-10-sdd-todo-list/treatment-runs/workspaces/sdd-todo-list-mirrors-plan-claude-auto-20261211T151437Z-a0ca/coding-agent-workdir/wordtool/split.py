def split_words(text: str) -> list[str]:
    """
    Split text on whitespace, lowercase, and strip punctuation from both ends.

    Args:
        text: Input text to split

    Returns:
        List of lowercased words with punctuation stripped from both ends.
        Empty words (after stripping) are dropped.
    """
    words = text.split()
    punctuation = ".,;:!?"
    result = []

    for word in words:
        word = word.lower()
        word = word.strip(punctuation)
        if word:
            result.append(word)

    return result

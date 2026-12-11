def split_words(text: str) -> list[str]:
    """Split text on whitespace, lowercase, and strip punctuation.

    Words are split on whitespace, converted to lowercase, and have the
    characters .,;:!? stripped from both ends. Words that are empty after
    stripping are dropped.

    Args:
        text: The text to split.

    Returns:
        A list of processed words.
    """
    if not text:
        return []

    words = text.split()
    result = []
    punctuation = ".,;:!?"

    for word in words:
        # Lowercase and strip punctuation
        word = word.lower().strip(punctuation)
        # Drop empty words
        if word:
            result.append(word)

    return result

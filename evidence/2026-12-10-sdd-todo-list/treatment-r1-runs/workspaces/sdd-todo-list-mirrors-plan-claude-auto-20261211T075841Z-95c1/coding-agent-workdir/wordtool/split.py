def split_words(text: str) -> list[str]:
    """Split text on whitespace, lowercase, and strip punctuation.

    Args:
        text: The text to split.

    Returns:
        A list of words lowercased with punctuation stripped from both ends.
        Words that are empty after stripping are dropped.
    """
    words = []
    for word in text.split():
        word = word.lower().strip(".,;:!?")
        if word:  # Drop empty words
            words.append(word)
    return words

def split_words(text: str) -> list[str]:
    """
    Split text on whitespace, lowercase, and strip punctuation from both ends.

    Words that become empty after stripping punctuation are dropped.

    Args:
        text: The input text to split

    Returns:
        A list of processed words
    """
    # Split on whitespace
    words = text.split()

    # Lowercase, strip punctuation, and filter empty words
    result = []
    for word in words:
        # Lowercase
        word = word.lower()
        # Strip only .,;:!? from both ends
        word = word.strip(".,;:!?")
        # Only add non-empty words
        if word:
            result.append(word)

    return result

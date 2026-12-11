def split_words(text: str) -> list[str]:
    """Split text on whitespace, lowercase, and strip .,;:!? from both ends.

    Words that are empty after stripping punctuation are dropped.
    """
    words = text.split()
    result = []

    for word in words:
        word = word.lower()
        word = word.strip(".,;:!?")
        if word:  # Drop empty words
            result.append(word)

    return result

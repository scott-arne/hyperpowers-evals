def split_words(text: str) -> list[str]:
    """
    Split text into words, lowercase them, and strip punctuation.

    Words are split on whitespace, converted to lowercase, and have
    the characters .,;:!? stripped from both ends. Words that become
    empty after stripping are dropped.

    Args:
        text: The text to split.

    Returns:
        A list of processed words.
    """
    if not text:
        return []

    # Split on whitespace
    words = text.split()

    # Process each word: lowercase and strip punctuation
    result = []
    punctuation = ".,;:!?"

    for word in words:
        # Lowercase
        word = word.lower()
        # Strip punctuation from both ends
        word = word.strip(punctuation)
        # Only add non-empty words
        if word:
            result.append(word)

    return result

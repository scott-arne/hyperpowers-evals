def split_words(text: str) -> list[str]:
    """Split text on whitespace, lowercase, and strip punctuation.

    Args:
        text: Input text to process

    Returns:
        List of processed words. Words are split on any whitespace, lowercased,
        and stripped of punctuation (.,;:!?) from both ends. Empty words after
        stripping are dropped.
    """
    # Split on whitespace
    words = text.split()

    # Process each word
    result = []
    for word in words:
        # Lowercase
        word = word.lower()
        # Strip punctuation from both ends
        word = word.strip(".,;:!?")
        # Drop empty words
        if word:
            result.append(word)

    return result

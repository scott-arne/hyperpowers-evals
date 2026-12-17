def split_words(text: str) -> list[str]:
    """
    Split text on whitespace, lowercase, and strip punctuation.

    Words are lowercased and have the characters .,;:!? stripped from both ends.
    Words that are empty after stripping are dropped.

    Args:
        text: The input text to split.

    Returns:
        A list of processed words.
    """
    words = text.split()
    result = []

    for word in words:
        # Lowercase and strip punctuation from both ends
        processed = word.lower().strip(".,;:!?")
        # Drop empty words
        if processed:
            result.append(processed)

    return result

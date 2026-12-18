def split_words(text: str) -> list[str]:
    """
    Split text on whitespace, lowercase, and strip punctuation from both ends.
    Empty words after stripping are dropped.

    Args:
        text: The input text to split and process

    Returns:
        A list of processed words
    """
    if not text:
        return []

    # Split on whitespace
    words = text.split()

    # Lowercase and strip punctuation from both ends
    punctuation = ".,;:!?"
    result = []
    for word in words:
        # Lowercase the word
        word = word.lower()
        # Strip punctuation from both ends
        word = word.strip(punctuation)
        # Only add non-empty words
        if word:
            result.append(word)

    return result

def split_words(text: str) -> list[str]:
    """
    Split text on whitespace, lowercase each word, and strip punctuation.

    Words that are empty after stripping punctuation are dropped.
    Punctuation stripped: .,;:!?

    Args:
        text: Input text to split

    Returns:
        List of processed words
    """
    words = text.split()
    result = []
    punctuation = ".,;:!?"

    for word in words:
        # Lowercase the word
        word = word.lower()
        # Strip punctuation from both ends
        word = word.strip(punctuation)
        # Only add non-empty words
        if word:
            result.append(word)

    return result

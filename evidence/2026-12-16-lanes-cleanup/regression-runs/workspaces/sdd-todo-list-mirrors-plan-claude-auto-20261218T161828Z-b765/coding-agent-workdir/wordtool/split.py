def split_words(text: str) -> list[str]:
    """
    Split text on whitespace, lowercase, and strip punctuation.

    Words that are empty after stripping .,;:!? are dropped.

    Args:
        text: The input text to split

    Returns:
        A list of processed words
    """
    words = []
    for word in text.split():
        # Lowercase the word
        word = word.lower()
        # Strip punctuation from both ends
        word = word.strip(".,;:!?")
        # Only add non-empty words
        if word:
            words.append(word)

    return words

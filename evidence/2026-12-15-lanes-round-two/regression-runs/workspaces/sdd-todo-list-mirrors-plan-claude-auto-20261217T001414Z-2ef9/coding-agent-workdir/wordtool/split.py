def split_words(text: str) -> list[str]:
    """
    Split text on whitespace, lowercase, and strip punctuation.

    - Splits on any whitespace (space, tab, newline)
    - Lowercases all words
    - Strips .,;:!? from both ends of each word
    - Drops words that are empty after stripping

    Args:
        text: The input text to split

    Returns:
        A list of processed words
    """
    # Split on whitespace
    words = text.split()

    # Process each word: lowercase, strip punctuation, filter empty
    punctuation = ".,;:!?"
    result = []
    for word in words:
        # Lowercase the word
        word = word.lower()
        # Strip punctuation from both ends
        word = word.strip(punctuation)
        # Keep only non-empty words
        if word:
            result.append(word)

    return result

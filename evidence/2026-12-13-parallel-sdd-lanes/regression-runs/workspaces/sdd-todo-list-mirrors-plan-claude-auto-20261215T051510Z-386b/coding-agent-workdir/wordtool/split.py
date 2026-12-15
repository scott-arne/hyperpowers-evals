def split_words(text: str) -> list[str]:
    """
    Split text on whitespace, lowercase, and strip punctuation.

    - Splits on any whitespace (spaces, tabs, newlines)
    - Converts to lowercase
    - Strips .,;:!? from both ends of each word
    - Drops words that are empty after stripping punctuation

    Args:
        text: The input text to split

    Returns:
        A list of processed words
    """
    words = text.split()
    result = []
    punctuation = ".,;:!?"

    for word in words:
        # Lowercase and strip punctuation
        word = word.lower().strip(punctuation)
        # Only add non-empty words
        if word:
            result.append(word)

    return result

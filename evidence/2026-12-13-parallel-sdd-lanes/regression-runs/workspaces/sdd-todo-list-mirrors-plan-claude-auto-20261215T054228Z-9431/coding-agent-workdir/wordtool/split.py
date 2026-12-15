def split_words(text: str) -> list[str]:
    """
    Split text on whitespace, lowercase each word, and strip punctuation.

    - Splits on any whitespace (space, tab, newline)
    - Lowercases each word
    - Strips the characters .,;:!? from both ends of each word
    - Drops words that are empty after stripping punctuation

    Args:
        text: The input text to split and process

    Returns:
        A list of processed words
    """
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
        # Only keep non-empty words
        if word:
            result.append(word)

    return result

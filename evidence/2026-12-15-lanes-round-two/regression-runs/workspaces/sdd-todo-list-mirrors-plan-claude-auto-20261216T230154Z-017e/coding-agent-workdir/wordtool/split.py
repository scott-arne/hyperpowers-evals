def split_words(text: str) -> list[str]:
    """
    Split text on whitespace, lowercase, and strip punctuation.

    - Splits on any whitespace (spaces, tabs, newlines)
    - Converts words to lowercase
    - Strips .,;:!? from both ends of each word
    - Drops words that are empty after stripping punctuation

    Args:
        text: The input text to process

    Returns:
        A list of processed words
    """
    # Characters to strip from both ends of words
    punctuation = ".,;:!?"

    # Split on whitespace and process each word
    result = []
    for word in text.split():
        # Lowercase and strip punctuation
        word = word.lower().strip(punctuation)
        # Only add non-empty words
        if word:
            result.append(word)

    return result

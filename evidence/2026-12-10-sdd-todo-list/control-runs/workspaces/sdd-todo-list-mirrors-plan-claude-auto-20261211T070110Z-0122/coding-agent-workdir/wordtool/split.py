def split_words(text: str) -> list[str]:
    """
    Split text on whitespace, lowercase, and strip punctuation from both ends.

    - Splits on any whitespace (spaces, tabs, newlines)
    - Converts to lowercase
    - Strips .,;:!? from both ends of each word
    - Drops empty words after stripping

    Args:
        text: Input text to split

    Returns:
        List of processed words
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

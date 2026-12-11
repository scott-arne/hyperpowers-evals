def split_words(text: str) -> list[str]:
    """
    Split text into words.

    - Splits on whitespace
    - Lowercases each word
    - Strips punctuation (.,;:!?) from both ends of each word
    - Drops words that are empty after stripping

    Args:
        text: The text to split

    Returns:
        A list of processed words
    """
    words = text.split()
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

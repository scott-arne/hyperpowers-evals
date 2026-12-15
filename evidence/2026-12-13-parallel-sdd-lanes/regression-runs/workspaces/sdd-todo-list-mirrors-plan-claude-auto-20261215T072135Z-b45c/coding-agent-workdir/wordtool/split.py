def split_words(text: str) -> list[str]:
    """
    Split text into words, normalized.

    - Splits on whitespace
    - Lowercases each word
    - Strips punctuation (.,;:!?) from both ends
    - Drops words that are empty after stripping

    Args:
        text: The input text to split

    Returns:
        A list of normalized words
    """
    words = text.split()
    result = []
    punctuation = ".,;:!?"

    for word in words:
        word = word.lower()
        word = word.strip(punctuation)
        if word:
            result.append(word)

    return result

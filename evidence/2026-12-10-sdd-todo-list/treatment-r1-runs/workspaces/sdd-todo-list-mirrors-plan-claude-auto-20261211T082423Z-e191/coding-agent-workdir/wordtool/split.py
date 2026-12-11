def split_words(text: str) -> list[str]:
    """
    Split text into words, lowercased and with punctuation stripped.

    - Splits on whitespace
    - Lowercases each word
    - Strips .,;:!? from both ends of each word
    - Drops words that are empty after stripping

    Args:
        text: Input text to split

    Returns:
        List of processed words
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

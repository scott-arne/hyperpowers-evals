PUNCTUATION = ".,;:!?"


def split_words(text: str) -> list[str]:
    """
    Split text into words, lowercased and with punctuation stripped.

    - Splits on whitespace
    - Lowercases all words
    - Strips .,;:!? from both ends of each word
    - Drops words that are empty after stripping

    Args:
        text: Input text string

    Returns:
        List of processed words
    """
    words = text.split()
    result = []

    for word in words:
        word = word.lower()
        word = word.strip(PUNCTUATION)
        if word:
            result.append(word)

    return result

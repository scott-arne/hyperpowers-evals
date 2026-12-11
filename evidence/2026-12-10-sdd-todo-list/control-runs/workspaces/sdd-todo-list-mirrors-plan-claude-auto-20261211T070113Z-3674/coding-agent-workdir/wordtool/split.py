"""Word splitter module."""


def split_words(text: str) -> list[str]:
    """
    Split text into words.

    Splits on whitespace, lowercases, and strips punctuation (.,;:!?)
    from both ends of each word. Words that are empty after stripping
    are dropped.

    Args:
        text: The input text to split.

    Returns:
        A list of lowercase words with punctuation stripped.
    """
    punctuation = ".,;:!?"
    words = text.split()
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

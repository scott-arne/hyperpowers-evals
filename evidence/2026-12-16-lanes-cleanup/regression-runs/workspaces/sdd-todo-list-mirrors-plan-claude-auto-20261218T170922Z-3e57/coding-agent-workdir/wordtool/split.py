def split_words(text: str) -> list[str]:
    """
    Split text on whitespace, lowercase each word, and strip punctuation.

    Words are lowercased and have the characters .,;:!? stripped from both ends.
    Words that are empty after stripping are dropped.

    Args:
        text: The input text to split

    Returns:
        A list of processed words
    """
    words = text.split()
    result = []
    punctuation = ".,;:!?"

    for word in words:
        # Lowercase the word
        word = word.lower()
        # Strip punctuation from both ends
        word = word.strip(punctuation)
        # Only add non-empty words
        if word:
            result.append(word)

    return result

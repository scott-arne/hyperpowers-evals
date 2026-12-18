def split_words(text: str) -> list[str]:
    """
    Split text into words.

    Splits on whitespace, lowercases each word, strips punctuation (.,;:!?)
    from both ends, and drops any words that are empty after stripping.

    Args:
        text: The input text to split

    Returns:
        A list of words
    """
    # Split on any whitespace
    words = text.split()

    # Process each word: lowercase and strip punctuation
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

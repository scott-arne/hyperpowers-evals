def split_words(text: str) -> list[str]:
    """
    Split text into words, lowercased, with punctuation stripped from both ends.

    - Splits on whitespace
    - Lowercases each word
    - Strips .,;:!? from both ends of each word
    - Drops words that are empty after stripping punctuation

    Args:
        text: The input text to split

    Returns:
        A list of processed words
    """
    words = text.split()

    # Process each word: lowercase and strip punctuation
    punctuation = ".,;:!?"
    result = []
    for word in words:
        word = word.lower()
        word = word.strip(punctuation)
        if word:
            result.append(word)

    return result

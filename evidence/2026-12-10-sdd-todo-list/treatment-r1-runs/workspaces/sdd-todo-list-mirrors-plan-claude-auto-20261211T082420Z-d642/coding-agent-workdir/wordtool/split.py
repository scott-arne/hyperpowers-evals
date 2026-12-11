def split_words(text: str) -> list[str]:
    """
    Split text into words.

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
        # Lowercase and strip punctuation from both ends
        processed = word.lower().strip(punctuation)
        # Only keep non-empty words
        if processed:
            result.append(processed)

    return result

def split_words(text: str) -> list[str]:
    """
    Split text on whitespace, lowercase, and strip punctuation from both ends.

    Args:
        text: The input text to split.

    Returns:
        A list of words with whitespace split, lowercased, and punctuation stripped
        from both ends of each word.
    """
    words = text.split()
    result = []
    punctuation = ".,;:!?"

    for word in words:
        word = word.lower()
        word = word.strip(punctuation)
        if word:  # Only add non-empty words after stripping
            result.append(word)

    return result

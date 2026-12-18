def split_words(text: str) -> list[str]:
    """
    Split text on whitespace, lowercase, and strip punctuation.

    Words that become empty after stripping punctuation are dropped.

    Args:
        text: The input text to split

    Returns:
        A list of processed words
    """
    words = text.split()
    result = []

    for word in words:
        # Lowercase
        word = word.lower()
        # Strip punctuation from both ends
        word = word.strip('.,;:!?')
        # Only keep non-empty words
        if word:
            result.append(word)

    return result

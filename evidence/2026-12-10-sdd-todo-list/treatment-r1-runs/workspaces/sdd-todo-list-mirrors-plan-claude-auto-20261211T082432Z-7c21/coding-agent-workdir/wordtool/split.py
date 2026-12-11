def split_words(text: str) -> list[str]:
    """
    Split text on whitespace, lowercase, and strip punctuation from both ends.

    Punctuation stripped: .,;:!?
    Words that are empty after stripping punctuation are dropped.

    Args:
        text: The input text to split.

    Returns:
        A list of words.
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

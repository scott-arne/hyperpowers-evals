def split_words(text: str) -> list[str]:
    """
    Split text on whitespace, lowercase, and strip punctuation from word ends.

    Words that are empty after stripping punctuation are dropped.

    Args:
        text: Input text to split

    Returns:
        List of lowercased words with punctuation stripped from both ends
    """
    words = text.split()

    result = []
    for word in words:
        word = word.lower()
        word = word.strip(".,;:!?")
        if word:
            result.append(word)

    return result

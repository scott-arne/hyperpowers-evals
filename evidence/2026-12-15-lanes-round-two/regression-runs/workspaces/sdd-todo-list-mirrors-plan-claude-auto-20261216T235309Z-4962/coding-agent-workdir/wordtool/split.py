def split_words(text: str) -> list[str]:
    """
    Split text on whitespace, lowercase, and strip punctuation.

    Args:
        text: The input text to split

    Returns:
        A list of words, lowercased, with punctuation stripped from both ends.
        Words that become empty after stripping are dropped.
    """
    words = text.split()

    punctuation = ".,;:!?"
    result = []
    for word in words:
        word = word.lower()
        word = word.strip(punctuation)
        if word:
            result.append(word)

    return result

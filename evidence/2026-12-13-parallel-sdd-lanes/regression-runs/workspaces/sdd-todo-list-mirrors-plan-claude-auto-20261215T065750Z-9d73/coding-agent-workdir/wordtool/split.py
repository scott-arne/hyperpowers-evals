def split_words(text: str) -> list[str]:
    """
    Split text into words, lowercase them, and strip punctuation.

    Words are split on whitespace. Each word is lowercased and stripped of
    the characters .,;:!? from both ends. Words that become empty after
    stripping punctuation are dropped.

    Args:
        text: The input text to split.

    Returns:
        A list of processed words.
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

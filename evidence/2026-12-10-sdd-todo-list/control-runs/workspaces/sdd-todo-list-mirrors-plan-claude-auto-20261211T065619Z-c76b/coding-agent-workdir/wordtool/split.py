def split_words(text: str) -> list[str]:
    """
    Split text on whitespace, lowercase, and strip punctuation.

    Args:
        text: The input text to split

    Returns:
        A list of words lowercased and stripped of punctuation (.,;:!?)
        Words that become empty after stripping are dropped.
    """
    # Split on whitespace
    tokens = text.split()

    # Define punctuation to strip
    punctuation = ".,;:!?"

    words = []
    for token in tokens:
        # Lowercase and strip punctuation from both ends
        word = token.lower().strip(punctuation)

        # Drop empty words after stripping
        if word:
            words.append(word)

    return words

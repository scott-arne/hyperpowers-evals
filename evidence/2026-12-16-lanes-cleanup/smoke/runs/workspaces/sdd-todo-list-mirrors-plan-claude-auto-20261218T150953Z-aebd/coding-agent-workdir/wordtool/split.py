def split_words(text: str) -> list[str]:
    """
    Split text on whitespace, lowercase, and strip punctuation from word ends.

    Args:
        text: The input text to split

    Returns:
        A list of words, lowercased and stripped of punctuation (.,;:!?)
        Words that are empty after stripping punctuation are dropped.
    """
    # Split on whitespace and lowercase
    words = text.split()

    # Punctuation to strip from ends of words
    punctuation = ".,;:!?"

    result = []
    for word in words:
        # Lowercase the word
        word = word.lower()
        # Strip punctuation from both ends
        word = word.strip(punctuation)
        # Only keep non-empty words after stripping
        if word:
            result.append(word)

    return result

def split_words(text: str) -> list[str]:
    """
    Split text on whitespace, lowercase, and strip punctuation.

    Words that are empty after stripping punctuation are dropped.

    Args:
        text: The input string to process.

    Returns:
        A list of processed words.
    """
    # Split on whitespace and lowercase
    words = text.split()

    # Strip punctuation from both ends and filter empty results
    punctuation = ".,;:!?"
    result = []
    for word in words:
        stripped = word.lower().strip(punctuation)
        if stripped:  # Only add non-empty words
            result.append(stripped)

    return result

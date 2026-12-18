def split_words(text: str) -> list[str]:
    """
    Split text on whitespace, lowercase it, and strip punctuation from both ends.

    Words that are empty after stripping punctuation are dropped.

    Args:
        text: The input text to split.

    Returns:
        A list of words with punctuation stripped and lowercased.
    """
    punctuation = ".,;:!?"
    stripped = (word.lower().strip(punctuation) for word in text.split())
    return [word for word in stripped if word]

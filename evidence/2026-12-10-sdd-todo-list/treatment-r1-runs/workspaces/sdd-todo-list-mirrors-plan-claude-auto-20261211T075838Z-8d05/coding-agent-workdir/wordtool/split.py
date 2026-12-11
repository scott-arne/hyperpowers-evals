def split_words(text: str) -> list[str]:
    """
    Split text on whitespace, lowercase, and strip punctuation.

    Args:
        text: The input text to process

    Returns:
        A list of words with whitespace-based splitting, lowercasing, and
        punctuation (.,;:!?) stripped from both ends. Empty words after
        stripping are dropped.
    """
    words = (word.lower().strip(".,;:!?") for word in text.split())
    return [word for word in words if word]

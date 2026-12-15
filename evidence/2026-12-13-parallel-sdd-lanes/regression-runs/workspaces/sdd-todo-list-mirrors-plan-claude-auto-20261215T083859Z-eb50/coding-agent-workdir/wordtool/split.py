def split_words(text: str) -> list[str]:
    """
    Splits text on whitespace, lowercases, and strips punctuation from both ends.
    Empty words after stripping are dropped.

    Args:
        text: The input text to split

    Returns:
        A list of processed words
    """
    punctuation = ".,;:!?"
    stripped = (word.lower().strip(punctuation) for word in text.split())
    return [word for word in stripped if word]

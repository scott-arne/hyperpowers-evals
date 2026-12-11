"""Word splitting module for wordtool."""


def split_words(text: str) -> list[str]:
    """
    Split text on whitespace, lowercase, and strip punctuation.

    Args:
        text: The text to split.

    Returns:
        A list of lowercase words with punctuation stripped from both ends.
        Words that are empty after stripping punctuation are dropped.
    """
    # Characters to strip from both ends of each word
    punctuation = ".,;:!?"

    # Split on whitespace, lowercase, strip punctuation, and filter empty strings
    words = []
    for word in text.split():
        word = word.lower().strip(punctuation)
        # Drop words that are empty after stripping
        if word:
            words.append(word)

    return words

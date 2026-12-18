"""Word splitting utilities for wordtool."""


def split_words(text: str) -> list[str]:
    """
    Split text into words, normalized and punctuation-stripped.

    Words are:
    - Split on whitespace (spaces, tabs, newlines)
    - Lowercased
    - Stripped of .,;:!? from both ends
    - Dropped if empty after stripping

    Args:
        text: Input text to split

    Returns:
        List of normalized words
    """
    words = text.split()
    result = []
    punctuation = ".,;:!?"

    for word in words:
        word = word.lower()
        word = word.strip(punctuation)
        if word:
            result.append(word)

    return result

"""Word splitting functionality for wordtool."""


def split_words(text: str) -> list[str]:
    """
    Split text into words, with preprocessing.

    - Splits on whitespace
    - Lowercases all words
    - Strips .,;:!? from both ends of each word
    - Drops words that are empty after stripping

    Args:
        text: The text to split

    Returns:
        A list of processed words
    """
    words = text.split()
    result = []

    for word in words:
        # Lowercase the word
        word = word.lower()
        # Strip punctuation from both ends
        word = word.strip(".,;:!?")
        # Drop empty words
        if word:
            result.append(word)

    return result

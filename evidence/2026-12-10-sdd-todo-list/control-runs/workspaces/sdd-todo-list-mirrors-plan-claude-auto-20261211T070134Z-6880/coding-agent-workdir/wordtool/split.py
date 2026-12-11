"""Word splitting module for wordtool."""


def split_words(text: str) -> list[str]:
    """
    Split text into words, lowercased and with punctuation stripped.

    Splits on whitespace, lowercases, and strips .,;:!? from both ends of each word.
    Words that become empty after stripping are dropped.

    Args:
        text: The input text to split.

    Returns:
        A list of processed words.
    """
    punctuation = ".,;:!?"
    words = []
    for token in text.split():
        word = token.lower().strip(punctuation)
        if word:
            words.append(word)
    return words

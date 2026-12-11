def split_words(text: str) -> list[str]:
    """
    Split text into words.

    Words are obtained by:
    1. Splitting on whitespace
    2. Lowercasing each word
    3. Stripping the characters .,;:!? from both ends
    4. Dropping words that are empty after stripping

    Args:
        text: The input text to split

    Returns:
        A list of words as described above
    """
    words = []
    for word in text.split():
        word = word.lower()
        word = word.strip(".,;:!?")
        if word:
            words.append(word)

    return words

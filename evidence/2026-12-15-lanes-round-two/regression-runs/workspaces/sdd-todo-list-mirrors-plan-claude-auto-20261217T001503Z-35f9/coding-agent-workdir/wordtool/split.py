def split_words(text: str) -> list[str]:
    """Split text on whitespace, lowercase, and strip punctuation from both ends."""
    punctuation = ".,;:!?"
    words = text.split()
    result = []

    for word in words:
        word = word.lower()
        word = word.strip(punctuation)
        if word:
            result.append(word)

    return result

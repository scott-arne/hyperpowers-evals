PUNCTUATION = ".,;:!?"


def split_words(text: str) -> list[str]:
    """Split text on whitespace, lowercase, strip .,;:!? from word ends, drop empties."""
    words = (word.lower().strip(PUNCTUATION) for word in text.split())
    return [word for word in words if word]

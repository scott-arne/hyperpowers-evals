def split_words(text: str) -> list[str]:
    """Split on whitespace, lowercase, strip .,;:!? from both ends, drop empties."""
    stripped = (word.lower().strip(".,;:!?") for word in text.split())
    return [word for word in stripped if word]

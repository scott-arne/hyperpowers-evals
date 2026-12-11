def split_words(text: str) -> list[str]:
    """Split on whitespace, lowercase, strip .,;:!? from word ends, drop empties."""
    return [w for w in (t.strip(".,;:!?") for t in text.lower().split()) if w]

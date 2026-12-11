def split_words(text: str) -> list[str]:
    """Split on whitespace, lowercase, strip `.,;:!?` from ends, and drop empty words."""
    words = text.split()
    result = []
    punctuation = ".,;:!?"

    for word in words:
        processed = word.lower().strip(punctuation)
        if processed:
            result.append(processed)

    return result

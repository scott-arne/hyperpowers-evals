def count_lines(text: str) -> int:
    """
    Count the number of non-empty lines in text.

    A line holding only whitespace is considered empty.

    Args:
        text: The input text to analyze

    Returns:
        The number of non-empty lines
    """
    if not text:
        return 0

    lines = text.split('\n')
    count = 0
    for line in lines:
        if line.strip():  # Non-empty after stripping whitespace
            count += 1
    return count

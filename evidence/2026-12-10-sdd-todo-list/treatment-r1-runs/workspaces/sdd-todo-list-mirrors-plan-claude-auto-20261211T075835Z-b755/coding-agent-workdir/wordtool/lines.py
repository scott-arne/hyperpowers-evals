def count_lines(text: str) -> int:
    """
    Count the number of non-empty lines in text.

    A line holding only whitespace is considered empty and not counted.

    Args:
        text: The text to count lines in

    Returns:
        The number of non-empty lines
    """
    return sum(1 for line in text.splitlines() if line.strip())

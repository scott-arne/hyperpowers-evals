def count_lines(text: str) -> int:
    """
    Count the number of non-empty lines in text.

    A line holding only whitespace is considered empty.

    Args:
        text: The input text to count lines in.

    Returns:
        The number of non-empty lines.
    """
    lines = text.split("\n")
    count = 0

    for line in lines:
        if line.strip():  # Only count non-empty lines
            count += 1

    return count

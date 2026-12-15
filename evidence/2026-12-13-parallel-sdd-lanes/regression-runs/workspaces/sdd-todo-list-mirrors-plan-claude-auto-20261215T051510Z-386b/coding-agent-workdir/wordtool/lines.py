def count_lines(text: str) -> int:
    """
    Count the number of non-empty lines in text.

    A line is considered non-empty if it contains at least one non-whitespace character.

    Args:
        text: The input text to count lines from.

    Returns:
        The number of non-empty lines.
    """
    return sum(1 for line in text.splitlines() if line.strip())

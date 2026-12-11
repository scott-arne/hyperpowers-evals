def count_lines(text: str) -> int:
    """
    Count the number of lines that hold something other than whitespace.

    Args:
        text: The input text to count lines in.

    Returns:
        The number of non-blank lines (lines with at least one non-whitespace character).
    """
    return sum(1 for line in text.splitlines() if line.strip())

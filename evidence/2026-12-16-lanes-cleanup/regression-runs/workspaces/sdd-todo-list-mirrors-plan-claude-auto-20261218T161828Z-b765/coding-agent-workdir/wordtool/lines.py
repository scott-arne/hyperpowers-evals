def count_lines(text: str) -> int:
    """
    Count the number of lines that hold something other than whitespace.

    Args:
        text: The input text to count lines from.

    Returns:
        The number of non-empty lines (lines with non-whitespace content).
    """
    return sum(1 for line in text.splitlines() if line.strip())

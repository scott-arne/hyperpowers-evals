def count_lines(text: str) -> int:
    """
    Counts the number of lines that hold something other than whitespace.

    A line holding only whitespace is empty and is not counted.

    Args:
        text: The input text to count lines from

    Returns:
        The number of non-empty lines
    """
    return sum(1 for line in text.splitlines() if line.strip())

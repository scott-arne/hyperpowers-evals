def count_lines(text: str) -> int:
    """Count the number of lines holding something other than whitespace.

    A line holding only whitespace is considered empty.

    Args:
        text: The text to count lines in.

    Returns:
        The number of non-empty lines.
    """
    lines = text.splitlines()
    return sum(1 for line in lines if line.strip())

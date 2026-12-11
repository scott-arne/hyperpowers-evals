def count_lines(text: str) -> int:
    """
    Count the number of non-empty lines in text.

    A line holding only whitespace is considered empty.

    Args:
        text: Input text to count lines from

    Returns:
        The number of lines that hold something other than whitespace
    """
    lines = text.split('\n')
    return sum(1 for line in lines if line.strip())

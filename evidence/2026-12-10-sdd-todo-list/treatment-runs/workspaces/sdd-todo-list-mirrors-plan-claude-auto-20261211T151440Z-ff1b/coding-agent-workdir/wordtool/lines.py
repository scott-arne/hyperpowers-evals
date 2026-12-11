def count_lines(text: str) -> int:
    """Count the number of non-empty lines in text.

    Args:
        text: Input text to count lines in.

    Returns:
        The number of lines that hold something other than whitespace.
    """
    lines = text.splitlines()
    return sum(1 for line in lines if line.strip())

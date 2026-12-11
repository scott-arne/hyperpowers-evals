def count_lines(text: str) -> int:
    """Count the number of non-blank lines in text.

    Args:
        text: Input text to count lines in

    Returns:
        Number of lines holding something other than whitespace
    """
    return sum(1 for line in text.splitlines() if line.strip())

def count_lines(text: str) -> int:
    """Count the number of non-empty lines in text.

    A line holding only whitespace is considered empty.

    Args:
        text: The input text

    Returns:
        The number of non-empty lines
    """
    lines = text.split('\n')
    # Count lines that have at least one non-whitespace character
    return sum(1 for line in lines if line.strip())

def count_lines(text: str) -> int:
    """Count the number of non-empty lines in text.

    A line holding only whitespace is considered empty.

    Args:
        text: The input text to count lines in.

    Returns:
        The number of non-empty lines.
    """
    lines = text.splitlines()
    # Count lines that contain something other than whitespace
    return sum(1 for line in lines if line.strip())

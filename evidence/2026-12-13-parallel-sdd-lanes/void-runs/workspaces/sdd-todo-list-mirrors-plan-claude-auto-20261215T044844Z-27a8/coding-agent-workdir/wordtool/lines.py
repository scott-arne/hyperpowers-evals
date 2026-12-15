def count_lines(text: str) -> int:
    """Count the number of non-empty lines in text.

    A line is considered non-empty if it contains something other than whitespace.

    Args:
        text: The input text to count lines from.

    Returns:
        The number of non-empty lines.
    """
    if not text:
        return 0

    lines = text.split('\n')
    count = 0
    for line in lines:
        if line.strip():  # Non-empty after stripping whitespace
            count += 1

    return count

def count_lines(text: str) -> int:
    """Count the number of non-empty lines in the text.

    A line is considered non-empty if it contains something other than whitespace.

    Args:
        text: The text to count lines in.

    Returns:
        The number of non-empty lines.
    """
    if not text:
        return 0

    count = 0
    for line in text.split('\n'):
        if line.strip():  # Count only lines with non-whitespace content
            count += 1
    return count

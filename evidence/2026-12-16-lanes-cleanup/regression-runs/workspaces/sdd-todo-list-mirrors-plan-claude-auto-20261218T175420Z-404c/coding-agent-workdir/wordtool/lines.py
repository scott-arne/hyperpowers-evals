def count_lines(text: str) -> int:
    """Count the number of lines that hold something other than whitespace.

    Args:
        text: The input text to count lines from.

    Returns:
        The number of non-empty lines (lines with content other than whitespace).
    """
    lines = text.split('\n')
    count = 0
    for line in lines:
        if line.strip():
            count += 1

    return count

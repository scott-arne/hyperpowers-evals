def count_lines(text: str) -> int:
    """
    Count the number of lines holding something other than whitespace.

    A line holding only whitespace is considered empty and not counted.

    Args:
        text: Input text to count lines in

    Returns:
        Number of non-empty lines
    """
    lines = text.splitlines()
    count = 0

    for line in lines:
        # A line is non-empty if it has content other than whitespace
        if line.strip():
            count += 1

    return count

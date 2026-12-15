def count_lines(text: str) -> int:
    """Count the number of lines holding something other than whitespace.

    A line is considered non-empty if it contains at least one non-whitespace
    character. Lines that contain only whitespace are not counted.

    Args:
        text: The text to count lines from.

    Returns:
        The number of non-empty lines.
    """
    if not text:
        return 0

    lines = text.split('\n')
    count = 0
    for line in lines:
        if line.strip():  # Non-empty if strip() is non-empty
            count += 1

    return count

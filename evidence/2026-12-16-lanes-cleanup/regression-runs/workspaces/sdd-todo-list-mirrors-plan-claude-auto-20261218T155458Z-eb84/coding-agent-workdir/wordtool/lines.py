def count_lines(text: str) -> int:
    """
    Count lines that hold something other than whitespace.

    A whitespace-only line is considered empty. A trailing newline
    does not create an extra line.

    Args:
        text: The input text to count lines in

    Returns:
        The number of non-empty lines
    """
    lines = text.split("\n")
    count = 0

    for line in lines:
        # Only count lines that have non-whitespace content
        if line.strip():
            count += 1

    return count

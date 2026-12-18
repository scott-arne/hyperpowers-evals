def count_lines(text: str) -> int:
    """Count the number of lines that hold something other than whitespace.

    Args:
        text: Input text to count lines in.

    Returns:
        Number of non-empty lines (lines that hold something other than whitespace).
    """
    if not text:
        return 0

    lines = text.split('\n')
    count = 0
    for line in lines:
        if line.strip():  # Non-empty line holds something other than whitespace
            count += 1

    return count

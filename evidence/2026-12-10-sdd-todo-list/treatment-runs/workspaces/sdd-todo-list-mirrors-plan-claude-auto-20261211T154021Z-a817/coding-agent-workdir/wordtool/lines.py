def count_lines(text: str) -> int:
    """Count the number of non-blank lines in text.

    Lines that contain only whitespace are considered blank.
    """
    count = 0
    for line in text.split('\n'):
        if line.strip():  # Non-empty after stripping whitespace
            count += 1
    return count

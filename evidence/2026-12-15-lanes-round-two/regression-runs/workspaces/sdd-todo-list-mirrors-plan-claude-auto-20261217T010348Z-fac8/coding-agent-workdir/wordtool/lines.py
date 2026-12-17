def count_lines(text: str) -> int:
    """Count the number of non-empty lines in text.

    A line holding only whitespace is empty.
    """
    count = 0
    for line in text.splitlines():
        if line.strip():  # Non-empty after stripping whitespace
            count += 1
    return count

def count_lines(text: str) -> int:
    """Count the number of non-empty lines in text.

    A line is considered non-empty if it contains characters other than
    whitespace.
    """
    return sum(1 for line in text.splitlines() if line.strip())

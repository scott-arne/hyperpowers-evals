def count_lines(text: str) -> int:
    """Count the number of non-empty lines in text."""
    return sum(1 for line in text.splitlines() if line.strip())

def count_lines(text: str) -> int:
    """Count the number of non-blank lines in text."""
    lines = text.split('\n')
    return sum(1 for line in lines if line.strip())

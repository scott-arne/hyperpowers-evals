def count_lines(text: str) -> int:
    """Count non-empty lines in text. A line with only whitespace is empty."""
    return sum(1 for line in text.split('\n') if line.strip())

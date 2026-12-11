def count_lines(text: str) -> int:
    """Count non-empty lines (lines with more than whitespace)."""
    return sum(1 for line in text.splitlines() if line.strip())

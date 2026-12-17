def count_lines(text: str) -> int:
    """Return the number of lines that hold something other than whitespace."""
    return sum(1 for line in text.splitlines() if line.strip())

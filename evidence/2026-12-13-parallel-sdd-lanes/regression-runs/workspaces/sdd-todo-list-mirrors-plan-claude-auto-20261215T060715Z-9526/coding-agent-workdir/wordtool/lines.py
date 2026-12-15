def count_lines(text: str) -> int:
    """Count the lines that contain something other than whitespace."""
    return sum(1 for line in text.splitlines() if line.strip())

def count_lines(text: str) -> int:
    """Count the number of lines that hold something other than whitespace."""
    lines = text.split('\n')
    return sum(1 for line in lines if line.strip())

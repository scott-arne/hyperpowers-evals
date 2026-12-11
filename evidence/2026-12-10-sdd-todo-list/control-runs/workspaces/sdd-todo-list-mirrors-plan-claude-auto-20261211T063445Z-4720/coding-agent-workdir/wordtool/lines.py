def count_lines(text: str) -> int:
    """Count the number of lines that hold something other than whitespace."""
    count = 0
    for line in text.split('\n'):
        if line.strip():
            count += 1
    return count

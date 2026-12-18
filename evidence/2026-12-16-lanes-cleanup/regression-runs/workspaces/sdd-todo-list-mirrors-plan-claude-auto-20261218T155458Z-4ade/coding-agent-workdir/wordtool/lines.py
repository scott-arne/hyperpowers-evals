def count_lines(text: str) -> int:
    """Count the number of non-empty lines in text.

    A line is considered non-empty if it contains anything other than whitespace.
    """
    lines = text.split('\n')
    return sum(1 for line in lines if line.strip())

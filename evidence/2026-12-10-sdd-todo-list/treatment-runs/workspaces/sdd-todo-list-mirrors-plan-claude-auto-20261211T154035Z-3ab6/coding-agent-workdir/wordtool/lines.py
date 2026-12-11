def count_lines(text: str) -> int:
    """Return the number of non-empty lines in text.

    A line holding only whitespace is empty.
    """
    return sum(1 for line in text.split("\n") if line.strip())

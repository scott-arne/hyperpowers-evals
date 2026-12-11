def count_lines(text: str) -> int:
    """
    Count the number of non-empty lines in text.

    A line is considered non-empty if it contains something other than whitespace.

    Args:
        text: The input text to count lines in

    Returns:
        The number of non-empty lines in the text
    """
    return sum(1 for line in text.split('\n') if line.strip())

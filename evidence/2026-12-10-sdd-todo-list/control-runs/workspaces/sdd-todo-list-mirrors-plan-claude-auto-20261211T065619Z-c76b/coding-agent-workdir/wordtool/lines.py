def count_lines(text: str) -> int:
    """
    Count the number of non-empty lines in text.

    Lines break where str.splitlines() breaks them (LF, CRLF, a lone CR
    and other Unicode line boundaries). A line holding only whitespace is empty.

    Args:
        text: The input text to count lines in

    Returns:
        The number of lines that hold something other than whitespace
    """
    lines = text.splitlines()
    return sum(1 for line in lines if line.strip())

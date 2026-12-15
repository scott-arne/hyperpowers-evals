def format_report(words: int, lines: int) -> str:
    """
    Format word and line counts as a report string.

    Args:
        words: The number of words.
        lines: The number of lines.

    Returns:
        A formatted string in the format "{words} words, {lines} lines".
    """
    return f"{words} words, {lines} lines"

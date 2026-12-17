"""Report formatting for word and line counts."""


def format_report(words: int, lines: int) -> str:
    """Format word and line counts as a report string.

    Args:
        words: The number of words.
        lines: The number of lines.

    Returns:
        A formatted string like "4 words, 2 lines".
    """
    return f"{words} words, {lines} lines"

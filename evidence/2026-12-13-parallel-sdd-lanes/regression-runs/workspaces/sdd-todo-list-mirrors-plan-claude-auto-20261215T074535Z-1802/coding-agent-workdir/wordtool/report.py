"""Report formatting functionality for wordtool."""


def format_report(words: int, lines: int) -> str:
    """
    Format word and line counts as a human-readable report string.

    Args:
        words: The number of words
        lines: The number of lines

    Returns:
        A formatted string like "N words, M lines"
    """
    return f"{words} words, {lines} lines"

def format_report(words: int, lines: int) -> str:
    """
    Format word and line counts into a human-readable report string.

    Args:
        words: The number of words to report.
        lines: The number of lines to report.

    Returns:
        A formatted string like "4 words, 2 lines".
    """
    return f"{words} words, {lines} lines"

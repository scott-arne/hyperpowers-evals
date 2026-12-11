def format_report(words: int, lines: int) -> str:
    """Format word and line counts into a report string.

    Args:
        words: Number of words.
        lines: Number of lines.

    Returns:
        A formatted string like "4 words, 2 lines".
    """
    return f"{words} words, {lines} lines"

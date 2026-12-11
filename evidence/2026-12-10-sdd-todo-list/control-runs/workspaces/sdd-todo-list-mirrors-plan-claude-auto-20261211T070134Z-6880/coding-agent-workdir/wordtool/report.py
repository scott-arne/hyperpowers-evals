"""Report formatting module for wordtool."""


def format_report(words: int, lines: int) -> str:
    """
    Format word and line counts into a readable report string.

    Args:
        words: The number of words.
        lines: The number of lines.

    Returns:
        A formatted string like "4 words, 2 lines".
    """
    return f"{words} words, {lines} lines"

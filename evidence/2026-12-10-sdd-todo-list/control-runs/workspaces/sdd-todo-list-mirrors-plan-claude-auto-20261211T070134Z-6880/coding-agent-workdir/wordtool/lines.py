"""Line counting module for wordtool."""


def count_lines(text: str) -> int:
    """
    Count the number of non-empty lines in text.

    A line is considered empty if it contains only whitespace or is blank.

    Args:
        text: The input text to count lines in.

    Returns:
        The number of non-empty lines.
    """
    lines = text.splitlines()
    return sum(1 for line in lines if line.strip())

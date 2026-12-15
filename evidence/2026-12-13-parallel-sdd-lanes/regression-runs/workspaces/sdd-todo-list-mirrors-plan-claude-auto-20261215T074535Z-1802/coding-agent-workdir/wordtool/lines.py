"""Line counting functionality for wordtool."""


def count_lines(text: str) -> int:
    """
    Count the number of lines that hold something other than whitespace.

    A line holding only whitespace (spaces, tabs, etc.) is considered empty
    and is not counted.

    Args:
        text: The text to count lines in

    Returns:
        The number of non-empty lines
    """
    lines = text.splitlines()
    count = 0

    for line in lines:
        # Skip lines that are empty or contain only whitespace
        if line.strip():
            count += 1

    return count

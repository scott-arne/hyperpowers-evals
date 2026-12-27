from inventory.parse import parse_line


def total_quantity(lines: list[str]) -> int:
    """
    Sum the quantities in a list of 'name,qty' lines.

    Args:
        lines: A list of strings in the format 'name,qty'

    Returns:
        The sum of all quantities found in the lines
    """
    return sum(parse_line(line)[1] for line in lines)

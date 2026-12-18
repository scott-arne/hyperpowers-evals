from inventory.parse import parse_line


def total_quantity(lines: list[str]) -> int:
    """
    Calculate the total quantity from a list of 'name,qty' lines.

    Args:
        lines: A list of strings in the format 'name,qty'

    Returns:
        The sum of all quantities found in the lines

    Raises:
        ValueError: If any line doesn't have a valid quantity (from parse_line)
    """
    total = 0
    for line in lines:
        _, qty = parse_line(line)
        total += qty
    return total

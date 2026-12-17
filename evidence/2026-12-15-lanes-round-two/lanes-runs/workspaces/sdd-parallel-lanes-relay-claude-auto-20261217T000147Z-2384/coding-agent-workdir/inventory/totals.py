from inventory.parse import parse_line


def total_quantity(lines: list[str]) -> int:
    """Sum the quantities from a list of lines.

    Args:
        lines: A list of strings in the format 'name,qty'

    Returns:
        The sum of all quantities found in lines

    Raises:
        ValueError: If any line does not contain a valid quantity (from parse_line)
    """
    total = 0
    for line in lines:
        _, qty = parse_line(line)
        total += qty
    return total

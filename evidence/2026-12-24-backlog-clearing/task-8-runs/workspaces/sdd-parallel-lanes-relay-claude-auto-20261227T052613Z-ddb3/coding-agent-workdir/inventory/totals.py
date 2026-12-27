from inventory.parse import parse_line


def total_quantity(lines: list[str]) -> int:
    """Sum the quantities from a list of parsed inventory lines.

    Args:
        lines: A list of strings in format "name,qty"

    Returns:
        The sum of all quantities
    """
    total = 0
    for line in lines:
        _, qty = parse_line(line)
        total += qty
    return total

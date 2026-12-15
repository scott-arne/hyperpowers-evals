from inventory.parse import parse_line


def total_quantity(lines: list[str]) -> int:
    """Sum the quantities from a list of parsed lines.

    Args:
        lines: A list of strings formatted as 'name,qty'.

    Returns:
        The sum of all quantities.

    Raises:
        ValueError: When a line is missing a quantity.
    """
    total = 0
    for line in lines:
        _, quantity = parse_line(line)
        total += quantity
    return total

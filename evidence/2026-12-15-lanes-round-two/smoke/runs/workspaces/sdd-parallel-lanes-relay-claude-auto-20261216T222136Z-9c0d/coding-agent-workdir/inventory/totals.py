"""Calculate total quantities from inventory lines."""

from inventory.parse import parse_line


def total_quantity(lines: list[str]) -> int:
    """Sum the quantities from inventory lines.

    Args:
        lines: A list of strings in the format "name,qty" where qty is an integer.

    Returns:
        The sum of all quantities found in the lines.
    """
    total = 0
    for line in lines:
        _, qty = parse_line(line)
        total += qty
    return total

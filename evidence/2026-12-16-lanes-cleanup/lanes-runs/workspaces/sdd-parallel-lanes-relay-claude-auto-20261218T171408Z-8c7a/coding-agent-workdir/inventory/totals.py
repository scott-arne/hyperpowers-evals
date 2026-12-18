from inventory.parse import parse_line


def total_quantity(lines: list[str]) -> int:
    """
    Sums the quantities found in a list of 'name,qty' lines.

    Args:
        lines: A list of strings in the format "name,qty"

    Returns:
        The sum of all quantities as an integer
    """
    total = 0
    for line in lines:
        _, qty = parse_line(line)
        total += qty
    return total

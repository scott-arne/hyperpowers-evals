from inventory.parse import parse_line


def total_quantity(lines: list[str]) -> int:
    """Sum the quantities parse_line finds in a list of stock lines.

    Args:
        lines: A list of strings in the format 'name,qty'

    Returns:
        The sum of all quantities found in the lines
    """
    total = 0
    for line in lines:
        _, qty = parse_line(line)
        total += qty
    return total

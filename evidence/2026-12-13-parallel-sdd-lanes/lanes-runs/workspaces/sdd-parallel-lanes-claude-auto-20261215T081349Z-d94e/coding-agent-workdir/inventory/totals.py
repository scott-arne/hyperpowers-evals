from inventory.parse import parse_line


def total_quantity(lines: list[str]) -> int:
    """
    Calculate the total quantity from a list of parsed lines.

    Args:
        lines: A list of strings in the format 'name,qty'

    Returns:
        The sum of all quantities found in the lines
    """
    total = 0
    for line in lines:
        _, quantity = parse_line(line)
        total += quantity
    return total

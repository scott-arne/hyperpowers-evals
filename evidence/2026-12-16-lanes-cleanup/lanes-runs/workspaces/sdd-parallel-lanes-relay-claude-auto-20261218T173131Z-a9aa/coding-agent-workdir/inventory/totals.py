from inventory.parse import parse_line


def total_quantity(lines: list[str]) -> int:
    """Return the sum of the quantities parse_line finds in lines."""
    return sum(parse_line(line)[1] for line in lines)

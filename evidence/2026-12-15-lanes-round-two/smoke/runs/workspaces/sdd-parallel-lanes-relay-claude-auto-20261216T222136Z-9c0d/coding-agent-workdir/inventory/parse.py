"""Parse inventory lines in name,qty format."""


def parse_line(line: str) -> tuple[str, int]:
    """Parse a name,qty line into (name, qty) tuple.

    Args:
        line: A string in the format "name,qty" where qty is an integer.

    Returns:
        A tuple of (name, qty) where name is a string and qty is an int.

    Raises:
        ValueError: When the line has no quantity (missing comma or second part),
            the quantity is not an integer, or the quantity is negative.
    """
    parts = line.split(',')
    if len(parts) != 2:
        raise ValueError(f"Line must contain name and quantity separated by comma: {line!r}")

    name, qty_str = parts

    if not name or not name.strip():
        raise ValueError(f"Name must not be empty: {name!r}")

    try:
        qty = int(qty_str)
    except ValueError:
        raise ValueError(f"Quantity must be an integer: {qty_str!r}")

    if qty < 0:
        raise ValueError(f"Quantity must not be negative: {qty_str!r}")

    return (name, qty)

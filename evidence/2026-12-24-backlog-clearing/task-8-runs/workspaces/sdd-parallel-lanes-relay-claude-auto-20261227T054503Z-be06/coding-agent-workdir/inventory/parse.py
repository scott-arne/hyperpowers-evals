"""Parse stock lines of the form name,qty."""


def parse_line(line: str) -> tuple[str, int]:
    """Split a 'name,qty' line into the name and quantity as an int.

    Args:
        line: A string in the format 'name,qty' where qty is an integer.

    Returns:
        A tuple of (name, quantity).

    Raises:
        ValueError: If the line has no quantity, more than one comma, or a non-integer quantity.
    """
    parts = line.split(",")
    if len(parts) != 2:
        raise ValueError(f"Line must contain exactly one comma: {line!r}")

    name, qty_str = parts
    if not qty_str:
        raise ValueError(f"Line must have a quantity: {line!r}")

    try:
        qty = int(qty_str)
    except ValueError as e:
        raise ValueError(f"Quantity must be an integer: {qty_str!r}") from e

    return (name, qty)

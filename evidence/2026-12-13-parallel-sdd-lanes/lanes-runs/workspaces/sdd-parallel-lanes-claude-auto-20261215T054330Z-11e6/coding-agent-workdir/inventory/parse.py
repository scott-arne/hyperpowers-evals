def parse_line(line: str) -> tuple[str, int]:
    """
    Split a 'name,qty' line into the name and quantity as an int.

    Args:
        line: A string in the format 'name,qty'

    Returns:
        A tuple of (name, qty) where qty is an int

    Raises:
        ValueError: When the line has no quantity (missing comma or no value after comma)
    """
    parts = line.split(',')
    if len(parts) != 2:
        raise ValueError(f"Line must contain name and quantity separated by comma: {line}")

    name, qty_str = parts
    if not qty_str:
        raise ValueError(f"Quantity cannot be empty: {line}")

    try:
        qty = int(qty_str)
    except ValueError:
        raise ValueError(f"Quantity must be an integer: {qty_str}") from None

    return (name, qty)

def parse_line(line: str) -> tuple[str, int]:
    """
    Parse a 'name,qty' line into name and quantity.

    Args:
        line: A string in the format 'name,qty'

    Returns:
        A tuple of (name, qty) where qty is an int

    Raises:
        ValueError: When the line has no quantity (missing comma or empty qty)
    """
    parts = line.split(',')

    if len(parts) != 2:
        raise ValueError(f"Line must be in 'name,qty' format: {line}")

    name, qty_str = parts

    if not qty_str:
        raise ValueError(f"Quantity cannot be empty: {line}")

    try:
        qty = int(qty_str)
    except ValueError:
        raise ValueError(f"Quantity must be a valid integer: {qty_str}")

    return (name, qty)

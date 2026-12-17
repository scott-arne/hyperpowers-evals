def parse_line(line: str) -> tuple[str, int]:
    """Split a 'name,qty' line into the name and quantity as an int.

    Args:
        line: A string in format 'name,qty' where qty is an integer.

    Returns:
        A tuple of (name, quantity).

    Raises:
        ValueError: If the line has no quantity (missing comma or no qty value).
    """
    parts = line.split(',')
    if len(parts) != 2:
        raise ValueError(f"Line must be in format 'name,qty', got: {line}")

    name, qty_str = parts
    if not qty_str:
        raise ValueError(f"Quantity cannot be empty in line: {line}")

    try:
        qty = int(qty_str)
    except ValueError:
        raise ValueError(f"Quantity must be an integer, got: {qty_str}")

    return (name, qty)

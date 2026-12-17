def parse_line(line: str) -> tuple[str, int]:
    """Split a 'name,qty' line into the name and quantity as an int.

    Args:
        line: A string in the format "name,qty"

    Returns:
        A tuple of (name: str, qty: int)

    Raises:
        ValueError: When the line has no quantity
    """
    parts = line.split(',')

    if len(parts) != 2:
        raise ValueError(f"Line must contain exactly one comma: {line}")

    name, qty_str = parts

    try:
        qty = int(qty_str)
    except ValueError:
        raise ValueError(f"Quantity must be an integer: {qty_str}")

    return (name, qty)

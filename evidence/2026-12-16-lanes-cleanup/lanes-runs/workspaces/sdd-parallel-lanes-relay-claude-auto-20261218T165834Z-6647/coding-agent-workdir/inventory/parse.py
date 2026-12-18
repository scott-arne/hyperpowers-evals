def parse_line(line: str) -> tuple[str, int]:
    """
    Parse a 'name,qty' line into the name and quantity.

    Args:
        line: A string in the format 'name,qty'

    Returns:
        A tuple of (name, quantity) where quantity is an int

    Raises:
        ValueError: When the line has no quantity (missing comma or no quantity part)
    """
    parts = line.split(",")
    if len(parts) != 2:
        raise ValueError(f"Line must be in 'name,qty' format: {line}")

    name, qty_str = parts
    try:
        qty = int(qty_str)
    except ValueError:
        raise ValueError(f"Quantity must be an integer: {qty_str}")

    return (name, qty)

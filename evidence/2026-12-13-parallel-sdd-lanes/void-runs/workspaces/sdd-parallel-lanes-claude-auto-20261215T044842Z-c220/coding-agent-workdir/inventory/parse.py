def parse_line(line: str) -> tuple[str, int]:
    """
    Parse a 'name,qty' line into name and quantity.

    Args:
        line: A string in the format "name,qty"

    Returns:
        A tuple of (name, quantity) where quantity is an int

    Raises:
        ValueError: If the line does not contain a quantity
    """
    parts = line.split(',')
    if len(parts) != 2:
        raise ValueError(f"Line must contain name and quantity separated by comma: {line}")

    name, qty_str = parts
    try:
        qty = int(qty_str)
    except ValueError:
        raise ValueError(f"Quantity must be an integer: {qty_str}")

    return (name, qty)

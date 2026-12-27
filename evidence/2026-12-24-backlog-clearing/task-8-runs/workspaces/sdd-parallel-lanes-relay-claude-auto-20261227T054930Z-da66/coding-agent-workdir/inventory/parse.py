def parse_line(line: str) -> tuple[str, int]:
    """Parse a 'name,qty' line into name and quantity.

    Args:
        line: A string in format 'name,qty' where qty is an integer

    Returns:
        A tuple of (name, quantity) where quantity is an int

    Raises:
        ValueError: If the line does not contain a quantity
    """
    parts = line.split(',')

    if len(parts) != 2:
        raise ValueError(f"Line must contain exactly one comma: {line}")

    name, qty_str = parts

    try:
        qty = int(qty_str)
    except ValueError:
        raise ValueError(f"Quantity must be an integer: {qty_str}") from None

    return (name, qty)

def parse_line(line: str) -> tuple[str, int]:
    """
    Parse a 'name,qty' line into name and quantity.

    Args:
        line: A string in the format 'name,qty'

    Returns:
        A tuple of (name, qty) where qty is an int

    Raises:
        ValueError: When the line has no quantity (missing comma or value after comma)
    """
    parts = line.split(",")
    if len(parts) < 2 or not parts[1]:
        raise ValueError(f"Line missing quantity: {line}")
    name = parts[0]
    try:
        qty = int(parts[1])
    except ValueError:
        raise ValueError(f"Quantity is not an integer: {parts[1]}") from None
    return (name, qty)

def parse_line(line: str) -> tuple[str, int]:
    """
    Split a 'name,qty' line into name and quantity.

    Args:
        line: A string in the format "name,qty"

    Returns:
        A tuple of (name, quantity) where quantity is an int

    Raises:
        ValueError: If the line has no quantity, a non-integer quantity, or more than two fields
    """
    parts = line.split(',')

    if len(parts) > 2:
        raise ValueError(f"Line has too many fields: {line}")

    if len(parts) < 2 or not parts[1].strip():
        raise ValueError(f"Line has no quantity: {line}")

    name = parts[0].strip()
    qty_str = parts[1].strip()

    try:
        qty = int(qty_str)
    except ValueError:
        raise ValueError(f"Invalid quantity: {qty_str}") from None

    return (name, qty)

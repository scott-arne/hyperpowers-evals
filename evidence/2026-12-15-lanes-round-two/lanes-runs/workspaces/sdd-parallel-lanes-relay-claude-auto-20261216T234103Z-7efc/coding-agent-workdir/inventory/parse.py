def parse_line(line: str) -> tuple[str, int]:
    """
    Splits a 'name,qty' line into the name and quantity.

    Args:
        line: A string in the format "name,qty"

    Returns:
        A tuple of (name, quantity) where quantity is an int

    Raises:
        ValueError: When the line has no quantity, extra fields, or negative quantity
    """
    parts = line.split(",")

    if len(parts) < 2:
        raise ValueError(f"Line has no quantity: {line}")

    if len(parts) > 2:
        raise ValueError(f"Line has extra fields: {line}")

    name = parts[0]
    qty = int(parts[1])

    if qty < 0:
        raise ValueError(f"Quantity must be non-negative: {line}")

    return (name, qty)

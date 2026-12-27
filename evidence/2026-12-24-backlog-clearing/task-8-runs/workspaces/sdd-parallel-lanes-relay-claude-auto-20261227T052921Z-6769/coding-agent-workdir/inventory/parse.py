def parse_line(line: str) -> tuple[str, int]:
    """
    Split a 'name,qty' line into the name and quantity.

    Args:
        line: A string in the format 'name,qty' where qty is an integer.

    Returns:
        A tuple of (name, quantity).

    Raises:
        ValueError: If the line does not contain a quantity, has extra fields, or has a negative quantity.
    """
    parts = line.split(',')
    if len(parts) != 2:
        raise ValueError(f"Line '{line}' must have exactly two comma-separated fields")

    name = parts[0]
    qty = int(parts[1])

    if qty < 0:
        raise ValueError(f"Quantity must not be negative: {qty}")

    return (name, qty)

def parse_line(line: str) -> tuple[str, int]:
    """
    Parse a 'name,qty' line into the name and quantity.

    Args:
        line: A string in the format 'name,qty' where qty is an integer.

    Returns:
        A tuple of (name, quantity) where name is a string and quantity is an int.

    Raises:
        ValueError: If the line does not contain a quantity (no comma).
    """
    parts = line.split(',')
    if len(parts) < 2:
        raise ValueError(f"Line has no quantity: {line}")

    name = parts[0]
    qty_str = parts[1]
    qty = int(qty_str)

    return (name, qty)

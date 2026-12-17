def parse_line(line: str) -> tuple[str, int]:
    """Split a 'name,qty' line into name and quantity.

    Args:
        line: A string in the format 'name,qty'

    Returns:
        A tuple of (name, quantity as int)

    Raises:
        ValueError: If the line does not contain a quantity
    """
    parts = line.split(",")
    if len(parts) < 2:
        raise ValueError("line must contain a quantity")

    name = parts[0]
    qty = int(parts[1])
    return (name, qty)

def parse_line(line: str) -> tuple[str, int]:
    """
    Parse a 'name,qty' line into a tuple of (name, quantity).

    Args:
        line: A string in the format 'name,qty'

    Returns:
        A tuple of (name, quantity) where quantity is an int

    Raises:
        ValueError: If the line does not have exactly two fields, or the
            quantity is not an integer
    """
    parts = line.split(",")
    if len(parts) < 2:
        raise ValueError("Line must contain a quantity")
    if len(parts) != 2:
        raise ValueError(f"Line must have exactly two fields: {line!r}")

    name = parts[0]
    try:
        qty = int(parts[1])
    except ValueError:
        raise ValueError(f"Quantity must be an integer: {parts[1]!r}") from None

    return (name, qty)

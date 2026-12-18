def parse_line(line: str) -> tuple[str, int]:
    """
    Parse a 'name,qty' line into a tuple of (name, qty).

    Args:
        line: A string in the format 'name,qty'

    Returns:
        A tuple of (name: str, qty: int)

    Raises:
        ValueError: If the line does not contain a quantity
    """
    parts = line.split(',')
    if len(parts) != 2:
        raise ValueError(f"Invalid line format: {line!r}. Expected 'name,qty'.")

    name, qty_str = parts
    try:
        qty = int(qty_str)
    except ValueError:
        raise ValueError(f"Invalid quantity: {qty_str!r}. Must be an integer.")

    return (name, qty)

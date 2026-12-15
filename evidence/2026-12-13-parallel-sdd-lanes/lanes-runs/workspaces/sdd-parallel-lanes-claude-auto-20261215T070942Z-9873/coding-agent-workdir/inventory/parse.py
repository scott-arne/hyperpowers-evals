def parse_line(line: str) -> tuple[str, int]:
    """Split a 'name,qty' line into the name and quantity as an int.

    Args:
        line: A string formatted as 'name,qty'.

    Returns:
        A tuple of (name, quantity).

    Raises:
        ValueError: When the line has no quantity.
    """
    parts = line.split(",")
    if len(parts) != 2:
        raise ValueError(f"Line must have both name and quantity: {line!r}")
    name, qty_str = parts
    return name, int(qty_str)

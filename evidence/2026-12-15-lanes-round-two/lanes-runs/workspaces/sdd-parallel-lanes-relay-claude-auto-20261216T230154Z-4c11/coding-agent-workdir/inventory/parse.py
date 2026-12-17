def parse_line(line: str) -> tuple[str, int]:
    """
    Parse a 'name,qty' line into (name, qty).

    Args:
        line: A string in format 'name,qty'

    Returns:
        A tuple of (name, qty_as_int)

    Raises:
        ValueError: When the line has no quantity
    """
    parts = line.split(",")
    if len(parts) < 2:
        raise ValueError(f"Line has no quantity: {line}")
    name = parts[0]
    qty = int(parts[1])
    return (name, qty)

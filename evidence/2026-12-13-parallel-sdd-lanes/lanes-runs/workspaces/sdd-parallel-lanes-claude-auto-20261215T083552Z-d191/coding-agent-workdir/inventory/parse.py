def parse_line(line: str) -> tuple[str, int]:
    """
    Parse a 'name,qty' line into a tuple of (name, qty).

    Args:
        line: A string in the format 'name,qty'

    Returns:
        A tuple of (name, qty_as_int)

    Raises:
        ValueError: If the line does not contain a quantity (no comma or missing qty)
    """
    parts = line.split(',')
    if len(parts) < 2 or not parts[1].strip():
        raise ValueError(f"Line has no quantity: {line}")

    name = parts[0].strip()
    try:
        qty = int(parts[1].strip())
    except ValueError:
        raise ValueError(f"Quantity is not an integer: {parts[1]}")

    return (name, qty)

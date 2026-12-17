def parse_line(line: str) -> tuple[str, int]:
    """Split a 'name,qty' line into name and quantity as int.

    Args:
        line: A string in the format "name,qty"

    Returns:
        A tuple of (name: str, quantity: int)

    Raises:
        ValueError: When the line has no quantity (missing comma or second part)
    """
    parts = line.split(',')
    if len(parts) != 2:
        raise ValueError("Line must have both name and quantity separated by comma")

    name, qty_str = parts
    try:
        qty = int(qty_str)
    except ValueError as exc:
        raise ValueError(f"Quantity must be an integer, got '{qty_str}'") from exc

    return (name, qty)

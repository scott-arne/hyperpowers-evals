def parse_line(line: str) -> tuple[str, int]:
    """Parse a name,qty line into (name, quantity).

    Args:
        line: A string in the format "name,qty"

    Returns:
        A tuple of (name, quantity) where quantity is an int

    Raises:
        ValueError: If the line does not contain a quantity, or the
            quantity is not an integer or is negative
    """
    parts = line.split(",")
    if len(parts) != 2:
        raise ValueError("Line must contain name and quantity separated by comma")

    name, qty_str = parts
    try:
        qty = int(qty_str)
    except ValueError as exc:
        raise ValueError(f"Quantity is not an integer: {qty_str!r}") from exc
    if qty < 0:
        raise ValueError(f"Quantity must not be negative: {qty}")
    return (name, qty)

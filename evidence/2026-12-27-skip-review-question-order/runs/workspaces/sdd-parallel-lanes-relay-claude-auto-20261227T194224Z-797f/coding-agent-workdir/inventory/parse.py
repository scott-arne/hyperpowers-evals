def parse_line(line: str) -> tuple[str, int]:
    """
    Parse a 'name,qty' line into the name and quantity.

    Args:
        line: A comma-separated line with format 'name,qty'

    Returns:
        A tuple of (name, quantity) where quantity is an int

    Raises:
        ValueError: If the line does not have exactly two fields, has no value
            after the comma, or the quantity is not an integer. The message
            includes the offending line.
    """
    parts = line.split(',')
    if len(parts) != 2 or not parts[1]:
        raise ValueError(f"Line must be 'name,qty': {line!r}")

    name = parts[0]
    try:
        qty = int(parts[1])
    except ValueError as exc:
        raise ValueError(f"Quantity must be a valid integer: {line!r}") from exc

    return (name, qty)

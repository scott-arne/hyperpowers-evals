def parse_line(line: str) -> tuple[str, int]:
    """
    Parse a 'name,qty' line into the name and quantity.

    Args:
        line: A string in the format 'name,qty'

    Returns:
        A tuple of (name, quantity) where quantity is an int

    Raises:
        ValueError: When the line has no quantity, has more than two fields,
            or its quantity is not an integer or is negative
    """
    parts = line.split(',')

    if len(parts) < 2:
        raise ValueError(f"Missing quantity in line: {line}")
    if len(parts) > 2:
        raise ValueError(f"Too many fields in line: {line}")

    name = parts[0].strip()
    try:
        qty = int(parts[1])
    except ValueError:
        raise ValueError(f"Invalid quantity in line: {line}") from None

    if qty < 0:
        raise ValueError(f"Negative quantity in line: {line}")

    return (name, qty)

def parse_line(line: str) -> tuple[str, int]:
    """Parse a name,qty line into the name and quantity as an int.

    Args:
        line: A string in the format "name,qty"

    Returns:
        A tuple of (name, quantity)

    Raises:
        ValueError: When the line is not exactly name,qty or the quantity
            is not a non-negative integer.
    """
    parts = line.split(',')
    if len(parts) < 2:
        raise ValueError(f"Missing quantity in line: {line}")
    if len(parts) > 2:
        raise ValueError(f"Expected exactly two fields in line: {line}")

    name = parts[0]
    try:
        qty = int(parts[1])
    except ValueError:
        raise ValueError(f"Invalid quantity in line: {line}") from None
    if qty < 0:
        raise ValueError(f"Negative quantity in line: {line}")

    return (name, qty)

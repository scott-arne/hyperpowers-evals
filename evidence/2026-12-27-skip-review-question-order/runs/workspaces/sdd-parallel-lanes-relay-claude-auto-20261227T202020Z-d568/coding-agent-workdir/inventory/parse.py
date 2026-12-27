def parse_line(line: str) -> tuple[str, int]:
    """
    Parse a 'name,qty' line into a tuple of (name, quantity).

    Args:
        line: A string in the format "name,qty"

    Returns:
        A tuple of (name, quantity as int)

    Raises:
        ValueError: If the line does not contain a quantity (no comma or missing qty),
            has more than two fields, or the quantity is not a non-negative integer
    """
    parts = line.split(',')
    if len(parts) < 2 or not parts[1]:
        raise ValueError(f"Missing quantity in line: {line}")
    if len(parts) > 2:
        raise ValueError(f"Too many fields in line: {line}")

    name = parts[0]
    try:
        qty = int(parts[1])
    except ValueError:
        raise ValueError(f"Invalid quantity in line: {line}") from None
    if qty < 0:
        raise ValueError(f"Negative quantity {qty} in line: {line}")

    return (name, qty)

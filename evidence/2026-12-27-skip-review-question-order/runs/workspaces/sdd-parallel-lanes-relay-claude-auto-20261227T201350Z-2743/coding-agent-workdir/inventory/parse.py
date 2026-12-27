def parse_line(line: str) -> tuple[str, int]:
    """
    Split a 'name,qty' line into the name and quantity as an int.

    Args:
        line: A string in the format 'name,qty'

    Returns:
        A tuple of (name, quantity)

    Raises:
        ValueError: If the line has no quantity, has extra fields, or has a
            negative quantity
    """
    parts = line.split(",")
    if len(parts) < 2:
        raise ValueError(f"Missing quantity in line: {line}")
    if len(parts) > 2:
        raise ValueError(f"Too many fields in line: {line}")
    name = parts[0].strip()
    qty = int(parts[1])
    if qty < 0:
        raise ValueError(f"Negative quantity in line: {line}")
    return (name, qty)

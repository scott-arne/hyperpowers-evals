def parse_line(line: str) -> tuple[str, int]:
    """
    Parse a 'name,qty' line into the name and quantity as an int.

    Args:
        line: A string in the format 'name,qty'

    Returns:
        A tuple of (name, quantity) where quantity is an int

    Raises:
        ValueError: If the line has no quantity
    """
    parts = line.split(",")
    if len(parts) < 2:
        raise ValueError(f"Line must contain both name and quantity: {line}")

    name = parts[0].strip()
    try:
        qty = int(parts[1].strip())
    except ValueError:
        raise ValueError(f"Quantity must be an integer: {parts[1]}")

    return (name, qty)

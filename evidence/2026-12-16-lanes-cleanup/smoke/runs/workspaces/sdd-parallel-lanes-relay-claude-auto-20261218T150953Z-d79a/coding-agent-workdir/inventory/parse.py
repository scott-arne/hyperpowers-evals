def parse_line(line: str) -> tuple[str, int]:
    """Parse a name,qty line into the name and quantity as an int.

    Args:
        line: A string in the format "name,qty"

    Returns:
        A tuple of (name, quantity)

    Raises:
        ValueError: When the line has no quantity
    """
    parts = line.split(',')

    if len(parts) < 2:
        raise ValueError(f"Line has no quantity: {line}")

    name = parts[0]
    try:
        qty = int(parts[1])
    except ValueError:
        raise ValueError(f"Invalid quantity in line: {line}")

    return (name, qty)

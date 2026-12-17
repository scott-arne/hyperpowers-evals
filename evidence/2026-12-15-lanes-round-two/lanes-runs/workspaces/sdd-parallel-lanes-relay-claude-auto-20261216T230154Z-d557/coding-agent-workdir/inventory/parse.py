def parse_line(line: str) -> tuple[str, int]:
    """
    Parse a 'name,qty' line into (name, quantity).

    Args:
        line: A string in the format "name,qty"

    Returns:
        A tuple of (name, quantity) where quantity is an int

    Raises:
        ValueError: If the line does not contain a quantity
    """
    parts = line.split(',')
    if len(parts) < 2:
        raise ValueError("Line must contain both name and quantity")

    name = parts[0]
    qty = int(parts[1])

    return (name, qty)

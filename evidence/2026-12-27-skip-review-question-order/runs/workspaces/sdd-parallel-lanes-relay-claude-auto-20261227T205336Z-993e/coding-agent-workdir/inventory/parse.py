def parse_line(line: str) -> tuple[str, int]:
    """
    Parse a 'name,qty' line into the name and quantity.

    Args:
        line: A string in the format 'name,qty'

    Returns:
        A tuple of (name, qty) where name is a string and qty is an int

    Raises:
        ValueError: When the line has no quantity (missing comma or empty qty),
            has more than one comma, or the quantity is not an integer
    """
    parts = line.split(',')
    if len(parts) != 2 or parts[1] == '':
        raise ValueError(f"Invalid line format: {line}")

    name = parts[0]
    qty = int(parts[1])

    return (name, qty)

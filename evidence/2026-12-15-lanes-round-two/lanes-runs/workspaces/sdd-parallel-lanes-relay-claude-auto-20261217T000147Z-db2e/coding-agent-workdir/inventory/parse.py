def parse_line(line: str) -> tuple[str, int]:
    """
    Parse a 'name,qty' line into the name and quantity as an int.

    Args:
        line: A string in the format "name,qty"

    Returns:
        A tuple of (name, quantity as int)

    Raises:
        ValueError: When the line has no quantity or quantity is negative
    """
    parts = line.split(',')
    if len(parts) != 2:
        raise ValueError(f"Invalid line format: {line}")

    name, qty_str = parts
    # int("") will raise ValueError naturally for blank quantities
    qty = int(qty_str)

    if qty < 0:
        raise ValueError(f"Quantity must not be negative: {qty}")

    return (name, qty)

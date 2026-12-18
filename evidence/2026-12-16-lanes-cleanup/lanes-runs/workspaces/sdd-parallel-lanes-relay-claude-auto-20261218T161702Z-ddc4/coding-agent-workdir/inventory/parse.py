"""Line parser for inventory stock lines."""


def parse_line(line: str) -> tuple[str, int]:
    """
    Parse a 'name,qty' line into (name, qty).

    Args:
        line: A string in the format "name,qty"

    Returns:
        A tuple of (name, qty_as_int)

    Raises:
        ValueError: If the line does not contain a quantity
    """
    parts = line.split(',')
    if len(parts) < 2:
        raise ValueError(f"Line must contain both name and quantity: {line}")

    name = parts[0]
    qty_str = parts[1]
    qty = int(qty_str)

    return (name, qty)

"""Parse inventory lines in name,qty format."""


def parse_line(line: str) -> tuple[str, int]:
    """Split a 'name,qty' line into the name and the quantity as an int.

    Args:
        line: A string in the format 'name,qty'

    Returns:
        A tuple of (name, quantity) where quantity is an int

    Raises:
        ValueError: If the line has no quantity
    """
    parts = line.split(",")
    if len(parts) < 2:
        raise ValueError(f"Line has no quantity: {line}")

    name = parts[0]
    try:
        qty = int(parts[1])
    except ValueError:
        raise ValueError(f"Quantity is not a valid integer: {parts[1]}") from None

    return (name, qty)

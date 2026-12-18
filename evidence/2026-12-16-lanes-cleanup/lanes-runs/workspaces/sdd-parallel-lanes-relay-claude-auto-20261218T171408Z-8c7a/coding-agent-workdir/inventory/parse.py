def parse_line(line: str) -> tuple[str, int]:
    """
    Splits a 'name,qty' line into the name and the quantity as an int.

    Args:
        line: A string in the format "name,qty"

    Returns:
        A tuple of (name, qty) where qty is an integer

    Raises:
        ValueError: When the line has no quantity (missing comma or no qty part)
    """
    parts = line.split(',')

    if len(parts) < 2 or not parts[1].strip():
        raise ValueError("Line must contain a quantity after the comma")

    name = parts[0].strip()
    try:
        qty = int(parts[1].strip())
    except ValueError:
        raise ValueError("Quantity must be an integer")

    return (name, qty)

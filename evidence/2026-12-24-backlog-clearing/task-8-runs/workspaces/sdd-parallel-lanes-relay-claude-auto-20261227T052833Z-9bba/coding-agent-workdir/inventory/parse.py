"""Parse inventory lines in name,qty format."""


def parse_line(line: str) -> tuple[str, int]:
    """
    Split a 'name,qty' line into the name and quantity.

    Args:
        line: A string in the format 'name,qty'

    Returns:
        A tuple of (name, qty) where qty is an int

    Raises:
        ValueError: When the line has no quantity (missing comma or missing qty part)
    """
    parts = line.split(',')

    if len(parts) != 2 or parts[1].strip() == '':
        raise ValueError(f"Invalid line format: {line}")

    name = parts[0].strip()
    try:
        qty = int(parts[1].strip())
    except ValueError:
        raise ValueError(f"Invalid quantity: {parts[1]}")

    return (name, qty)

def parse_line(line: str) -> tuple[str, int]:
    """Parse a 'name,qty' line into (name, qty).

    Args:
        line: A string in the format "name,qty"

    Returns:
        A tuple of (name, qty) where qty is an int

    Raises:
        ValueError: If the line does not contain a quantity
    """
    parts = line.split(",")
    if len(parts) != 2:
        raise ValueError(f"Expected 'name,qty' format, got '{line}'")

    name, qty_str = parts
    return name, int(qty_str)

def parse_line(line: str) -> tuple[str, int]:
    """
    Parse a 'name,qty' line into a tuple of (name, quantity).

    Args:
        line: A string in the format 'name,qty'

    Returns:
        A tuple of (name, quantity) where quantity is an int

    Raises:
        ValueError: If the line is not exactly one name and one quantity
    """
    parts = line.split(",")
    if len(parts) != 2:
        raise ValueError(f"Expected exactly 2 fields (name,qty), got {len(parts)} in line: {line}")

    name = parts[0]
    qty = int(parts[1])
    return (name, qty)

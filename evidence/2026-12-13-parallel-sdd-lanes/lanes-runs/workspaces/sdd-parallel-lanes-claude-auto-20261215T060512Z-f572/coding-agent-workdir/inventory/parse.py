def parse_line(line: str) -> tuple[str, int]:
    """Parse a name,qty line into (name, qty as int).

    Args:
        line: A string in format "name,qty"

    Returns:
        A tuple of (name, qty) where qty is an integer

    Raises:
        ValueError: If the line does not contain a quantity
    """
    parts = line.split(',')

    if len(parts) < 2:
        raise ValueError(f"Missing quantity in line: {line}")

    name = parts[0]
    try:
        qty = int(parts[1])
    except ValueError:
        raise ValueError(f"Invalid quantity in line: {line}")

    return (name, qty)

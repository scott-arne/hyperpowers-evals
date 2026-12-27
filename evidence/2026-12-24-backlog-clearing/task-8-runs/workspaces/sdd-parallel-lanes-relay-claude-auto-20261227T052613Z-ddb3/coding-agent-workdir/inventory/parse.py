def parse_line(line: str) -> tuple[str, int]:
    """Parse a name,qty line into (name, qty).

    Args:
        line: A string in format "name,qty"

    Returns:
        A tuple of (name, quantity)

    Raises:
        ValueError: If the line has no quantity (missing comma or empty qty part)
    """
    parts = line.split(',')
    if len(parts) != 2 or parts[1] == '':
        raise ValueError(f"Line must be in format 'name,qty', got: {line}")

    name = parts[0]
    qty = int(parts[1])

    return (name, qty)

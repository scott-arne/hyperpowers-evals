def parse_line(line: str) -> tuple[str, int]:
    """
    Parse a "name,qty" line into (name, int(qty)).

    Args:
        line: A string in the format "name,qty"

    Returns:
        A tuple of (name, quantity as int)

    Raises:
        ValueError: When the line has no quantity (missing comma or qty part)
    """
    parts = line.split(",")
    if len(parts) != 2:
        raise ValueError(f"Line must be in format 'name,qty', got: {line}")

    name, qty_str = parts
    try:
        qty = int(qty_str)
    except ValueError:
        raise ValueError(f"Quantity must be an integer, got: {qty_str}")

    return (name, qty)

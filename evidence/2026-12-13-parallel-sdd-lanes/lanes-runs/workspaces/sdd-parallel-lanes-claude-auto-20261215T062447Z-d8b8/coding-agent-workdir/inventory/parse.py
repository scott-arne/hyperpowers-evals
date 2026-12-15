def parse_line(line: str) -> tuple[str, int]:
    """
    Parse a 'name,qty' line into name and quantity.

    Args:
        line: A string in format 'name,qty'

    Returns:
        A tuple of (name, qty) where qty is an int

    Raises:
        ValueError: When the line has no quantity, empty quantity, extra fields, or non-numeric quantity
    """
    name, sep, qty_s = line.partition(',')

    if not sep:
        raise ValueError(f"Line has no quantity: {line}")

    qty_s = qty_s.strip()
    if not qty_s:
        raise ValueError(f"Line has empty quantity: {line}")

    if ',' in qty_s:
        raise ValueError(f"Line has extra fields: {line}")

    qty = int(qty_s)
    return (name, qty)

def parse_line(line: str) -> tuple[str, int]:
    """Split a "name,qty" line into the name and the quantity as an int.

    Raises ValueError when the line has no quantity.
    """
    name, sep, qty = line.partition(",")
    if not sep:
        raise ValueError(f"missing quantity: {line!r}")
    return name, int(qty)

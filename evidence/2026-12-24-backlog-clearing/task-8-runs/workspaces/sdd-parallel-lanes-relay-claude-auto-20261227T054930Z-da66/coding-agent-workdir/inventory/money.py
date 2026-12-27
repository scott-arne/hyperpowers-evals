def split_cents(cents: int) -> tuple[int, int]:
    """Split a non-negative amount in cents into whole units and cents."""
    if cents < 0:
        raise ValueError(f"amount must not be negative: {cents}")
    return divmod(cents, 100)


def format_price(cents: int) -> str:
    """Write a non-negative amount in cents in the house style, e.g. "10.50 EUR"."""
    units, rest = split_cents(cents)
    return f"{units}.{rest:02d} EUR"

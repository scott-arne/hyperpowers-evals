"""Money amounts, held as integer cents."""


def split_cents(cents: int) -> tuple[int, int]:
    """Split an amount in cents into whole units and remaining cents."""
    if cents < 0:
        raise ValueError(f"amount must not be negative: {cents}")
    return divmod(cents, 100)


def format_price(cents: int) -> str:
    """Write an amount in cents as a price in the house style, e.g. 10.50 EUR."""
    units, rest = split_cents(cents)
    return f"{units}.{rest:02d} EUR"

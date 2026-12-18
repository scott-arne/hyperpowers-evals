"""Money helpers: split amounts in cents and format prices."""


def split_cents(cents: int) -> tuple[int, int]:
    """Split an amount in cents into whole units and remaining cents."""
    if cents < 0:
        raise ValueError("amount must not be negative")
    return divmod(cents, 100)


def format_price(cents: int) -> str:
    """Format an amount in cents as a house-style price, e.g. "10.50 EUR"."""
    units, rest = split_cents(cents)
    return f"{units}.{rest:02d} EUR"

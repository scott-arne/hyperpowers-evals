"""Money helpers: splitting cents and writing prices."""


def split_cents(cents: int) -> tuple[int, int]:
    """Split an amount in cents into whole units and remaining cents."""
    if cents < 0:
        raise ValueError("amount must not be negative")
    return divmod(cents, 100)


def format_price(cents: int) -> str:
    """Write an amount in cents in the house style, e.g. 1050 -> "10.50 EUR"."""
    units, rest = split_cents(cents)
    return f"{units}.{rest:02d} EUR"

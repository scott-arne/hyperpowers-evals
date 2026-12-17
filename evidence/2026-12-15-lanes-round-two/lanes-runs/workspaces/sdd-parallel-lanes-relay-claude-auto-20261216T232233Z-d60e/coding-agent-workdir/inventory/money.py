"""Money helpers for the inventory report."""


def split_cents(cents: int) -> tuple[int, int]:
    """Split an amount in cents into whole units and remaining cents."""
    if cents < 0:
        raise ValueError("amount must not be negative")
    return divmod(cents, 100)


def format_price(cents: int) -> str:
    """Write an amount in cents as a price, e.g. 2599 -> "25.99 EUR"."""
    units, remainder = split_cents(cents)
    return f"{units}.{remainder:02d} EUR"

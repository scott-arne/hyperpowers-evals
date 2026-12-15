"""Money helpers: amounts are whole cents."""

from inventory import style


def split_cents(cents: int) -> tuple[int, int]:
    """Split an amount in cents into (whole units, remaining cents)."""
    if cents < 0:
        raise ValueError("amount must not be negative")
    return divmod(cents, 100)


def format_price(cents: int) -> str:
    """Write an amount in cents as a price in the house style."""
    units, rest = split_cents(cents)
    return style.PRICE_STYLE.format(units=units, cents=rest)

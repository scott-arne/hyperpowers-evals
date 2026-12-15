"""Money helpers: split an amount in cents and format it as a price."""

from inventory.style import PRICE_STYLE


def split_cents(cents: int) -> tuple[int, int]:
    """Split an amount in cents into (whole units, remaining cents)."""
    if cents < 0:
        raise ValueError(f"amount must not be negative: {cents}")
    return divmod(cents, 100)


def format_price(cents: int) -> str:
    """Write an amount in cents as a price in the house price style."""
    units, remainder = split_cents(cents)
    return PRICE_STYLE.format(units=units, cents=remainder)

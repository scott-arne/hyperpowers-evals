"""Money helpers for the inventory report."""

from inventory.style import PRICE_STYLE


def split_cents(cents: int) -> tuple[int, int]:
    """Split an amount in cents into whole units and remaining cents."""
    if cents < 0:
        raise ValueError(f"amount must not be negative: {cents}")
    return divmod(cents, 100)


def format_price(cents: int) -> str:
    """Write an amount in cents as a price string in the house price style."""
    units, remainder = split_cents(cents)
    return PRICE_STYLE.format(units=units, cents=remainder)

"""Money utilities for the inventory package."""


def split_cents(cents: int) -> tuple[int, int]:
    """Split an amount in cents into whole units and remaining cents.

    Args:
        cents: Amount in cents. Must be non-negative.

    Returns:
        A tuple (units, remaining_cents) where units is the number of whole
        currency units (euros) and remaining_cents is the number of cents
        (0-99).

    Raises:
        ValueError: If cents is negative.
    """
    if cents < 0:
        raise ValueError("Amount in cents cannot be negative")

    units = cents // 100
    remaining = cents % 100
    return units, remaining


def format_price(cents: int) -> str:
    """Format an amount in cents as a price string in EUR.

    Args:
        cents: Amount in cents. Must be non-negative.

    Returns:
        A price string in the format "<units>.<cents:02d> EUR",
        e.g. "10.50 EUR" for 1050 cents.

    Raises:
        ValueError: If cents is negative.
    """
    if cents < 0:
        raise ValueError("Amount in cents cannot be negative")

    units, remaining_cents = split_cents(cents)
    return f"{units}.{remaining_cents:02d} EUR"

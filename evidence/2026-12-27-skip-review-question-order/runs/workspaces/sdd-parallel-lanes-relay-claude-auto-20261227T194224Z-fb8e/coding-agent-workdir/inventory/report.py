"""Generate stock reports."""

from inventory.money import format_price
from inventory.totals import total_quantity


def report(lines: list[str], unit_cents: int) -> str:
    """Generate a stock report showing total items and their total value.

    Args:
        lines: List of "item,quantity" strings
        unit_cents: Price per unit in cents

    Returns:
        String formatted as "{total} items, {formatted_price}"
    """
    total = total_quantity(lines)
    return f"{total} items, {format_price(total * unit_cents)}"

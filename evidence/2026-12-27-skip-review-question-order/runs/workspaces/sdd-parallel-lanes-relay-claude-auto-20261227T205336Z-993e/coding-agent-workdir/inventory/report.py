"""Generate inventory stock reports."""

from inventory.totals import total_quantity
from inventory.money import format_price
from inventory.style import QUANTITY_UNIT


def report(lines: list[str], unit_cents: int) -> str:
    """
    Generate a stock report from inventory lines.

    Args:
        lines: List of 'name,qty' lines
        unit_cents: Price per unit in cents

    Returns:
        A string "<total> items, <price>", where <price> is format_price of
        the total quantity times unit_cents
    """
    total = total_quantity(lines)
    total_price = total * unit_cents
    formatted_price = format_price(total_price)
    return f"{total} {QUANTITY_UNIT}, {formatted_price}"

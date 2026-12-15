"""Report generation for inventory."""

from inventory.totals import total_quantity
from inventory.money import format_price
from inventory.style import QUANTITY_UNIT


def report(lines: list[str], unit_cents: int) -> str:
    """
    Generate a stock report from inventory lines.

    Args:
        lines: A list of strings in the format 'name,qty'
        unit_cents: The price per unit in cents

    Returns:
        A string formatted as "{total} items, {formatted_price}"
    """
    total = total_quantity(lines)
    return f"{total} {QUANTITY_UNIT}, {format_price(total * unit_cents)}"

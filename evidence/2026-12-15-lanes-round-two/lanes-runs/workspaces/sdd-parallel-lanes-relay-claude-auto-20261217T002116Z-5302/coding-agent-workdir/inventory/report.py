"""Stock report: combine quantity totals and pricing."""

from inventory.money import format_price
from inventory.style import QUANTITY_UNIT
from inventory.totals import total_quantity


def report(lines: list[str], unit_cents: int) -> str:
    """
    Generate a stock report line.

    Args:
        lines: A list of "name,qty" lines
        unit_cents: Price per unit in cents

    Returns:
        A string formatted as "{total} items, {formatted_price}"
    """
    total = total_quantity(lines)
    return f"{total} {QUANTITY_UNIT}, {format_price(total * unit_cents)}"

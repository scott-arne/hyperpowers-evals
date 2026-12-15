"""Stock report: combine total quantity and total price."""

from inventory.money import format_price
from inventory.totals import total_quantity


def report(lines: list[str], unit_cents: int) -> str:
    """
    Generate a stock report combining total quantity and total price.

    Args:
        lines: A list of strings in the format "name,qty"
        unit_cents: The price in cents per unit

    Returns:
        A string in the format "{total} items, {formatted_price}"
    """
    total = total_quantity(lines)
    total_price = total * unit_cents
    return f"{total} items, {format_price(total_price)}"

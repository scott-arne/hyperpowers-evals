"""Generate stock reports combining quantity and pricing."""

from inventory.totals import total_quantity
from inventory.money import format_price
from inventory.style import QUANTITY_UNIT


def report(lines: list[str], unit_cents: int) -> str:
    """
    Generate a stock report combining total quantity and formatted price.

    Args:
        lines: A list of inventory lines in the format 'name,qty'
        unit_cents: The price of one unit in cents

    Returns:
        A string in the format "{total} items, {formatted_price}"
    """
    total = total_quantity(lines)
    total_cost = total * unit_cents
    return f"{total} {QUANTITY_UNIT}, {format_price(total_cost)}"

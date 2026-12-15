"""Stock report generator for the inventory system."""

from inventory.totals import total_quantity
from inventory.money import format_price
from inventory.style import QUANTITY_UNIT


def report(lines: list[str], unit_cents: int) -> str:
    """Generate a stock report combining total quantity and formatted price.

    Args:
        lines: A list of strings in format "name,qty"
        unit_cents: The unit price in cents

    Returns:
        A string in format "{total} items, {price}" where total is the sum
        of all quantities and price is the formatted cost of all items
    """
    total = total_quantity(lines)
    total_cost = total * unit_cents
    formatted_price = format_price(total_cost)
    return f"{total} {QUANTITY_UNIT}, {formatted_price}"

"""Report utilities for the inventory package."""

from inventory.money import format_price
from inventory.style import QUANTITY_UNIT
from inventory.totals import total_quantity


def report(lines: list[str], unit_cents: int) -> str:
    """Generate a report line with total quantity and formatted price.

    Args:
        lines: A list of strings in the format "name,qty"
        unit_cents: The price of one unit in cents

    Returns:
        A string in the format "{total} items, {formatted_price}" where
        total is the sum of all quantities and formatted_price is the total
        cost formatted as currency.
    """
    total = total_quantity(lines)
    total_cost_cents = total * unit_cents
    formatted_price = format_price(total_cost_cents)
    return f"{total} {QUANTITY_UNIT}, {formatted_price}"

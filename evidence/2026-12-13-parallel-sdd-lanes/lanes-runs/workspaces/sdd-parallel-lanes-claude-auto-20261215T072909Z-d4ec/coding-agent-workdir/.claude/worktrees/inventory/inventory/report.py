"""Stock report: combine total quantity and formatted price."""

from inventory.money import format_price
from inventory.style import QUANTITY_UNIT
from inventory.totals import total_quantity


def report(lines: list[str], unit_cents: int) -> str:
    """Generate a stock report line showing total items and formatted price.

    Args:
        lines: A list of inventory lines in format "name,qty"
        unit_cents: Price per unit in cents

    Returns:
        A string formatted as "{total} items, {formatted_price}"
    """
    total = total_quantity(lines)
    total_cost = total * unit_cents
    formatted_cost = format_price(total_cost)
    return f"{total} {QUANTITY_UNIT}, {formatted_cost}"

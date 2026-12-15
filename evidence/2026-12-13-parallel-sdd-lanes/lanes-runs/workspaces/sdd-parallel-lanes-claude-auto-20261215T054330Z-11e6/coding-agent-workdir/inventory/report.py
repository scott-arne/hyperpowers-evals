"""Stock report generator."""

from inventory.money import format_price
from inventory.style import QUANTITY_UNIT
from inventory.totals import total_quantity


def report(lines: list[str], unit_cents: int) -> str:
    """
    Generate a stock report line with total quantity and formatted price.

    Args:
        lines: A list of inventory lines in the format 'name,qty'
        unit_cents: Price per unit in cents

    Returns:
        A string "<total> items, <price>" where <total> is the total
        quantity and <price> is format_price of total * unit_cents
    """
    total = total_quantity(lines)
    total_cost = total * unit_cents
    return f"{total} {QUANTITY_UNIT}, {format_price(total_cost)}"

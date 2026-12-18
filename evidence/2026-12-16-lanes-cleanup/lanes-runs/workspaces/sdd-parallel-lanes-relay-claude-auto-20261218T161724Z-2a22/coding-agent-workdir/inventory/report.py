"""Stock report generator for inventory items."""

from inventory.money import format_price
from inventory.style import QUANTITY_UNIT
from inventory.totals import total_quantity


def report(lines: list[str], unit_cents: int) -> str:
    """
    Generate a stock report from inventory lines and unit cost.

    Args:
        lines: A list of strings in the format 'name,qty'
        unit_cents: The cost per unit in cents

    Returns:
        A string report with the format "X items, <formatted_price>"
    """
    total = total_quantity(lines)
    total_cost = total * unit_cents
    return f"{total} {QUANTITY_UNIT}, {format_price(total_cost)}"

"""Stock report generator."""

from inventory.money import format_price
from inventory.totals import total_quantity


def report(lines: list[str], unit_cents: int) -> str:
    """
    Generate a stock report from a list of lines and unit price.

    Args:
        lines: A list of strings in the format 'name,qty'
        unit_cents: The price of one unit in cents

    Returns:
        A formatted string like "7 items, 10.50 EUR"
    """
    total = total_quantity(lines)
    total_cost = total * unit_cents
    return f"{total} items, {format_price(total_cost)}"

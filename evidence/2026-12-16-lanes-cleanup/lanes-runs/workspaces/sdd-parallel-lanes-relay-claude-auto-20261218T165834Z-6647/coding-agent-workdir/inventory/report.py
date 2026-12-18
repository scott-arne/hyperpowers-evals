"""Stock report generator."""

from inventory.money import format_price
from inventory.totals import total_quantity


def report(lines: list[str], unit_cents: int) -> str:
    """
    Generate a stock report from lines of item data.

    Args:
        lines: A list of strings in the format 'name,qty'
        unit_cents: The price per unit in cents

    Returns:
        A string "<total> items, <price>", where <price> is format_price of
        the total quantity times unit_cents.
    """
    total = total_quantity(lines)
    return f"{total} items, {format_price(total * unit_cents)}"

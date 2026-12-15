"""Stock report: combines total quantity and total price."""

from inventory.money import format_price
from inventory.totals import total_quantity


def report(lines: list[str], unit_cents: int) -> str:
    """
    Generate a stock report from a list of items.

    Args:
        lines: A list of strings in the format 'name,qty'
        unit_cents: The price of one unit in cents

    Returns:
        A formatted report string with total items and total price
    """
    total = total_quantity(lines)
    total_price = total * unit_cents
    return f"{total} items, {format_price(total_price)}"

"""Report builder for inventory."""

from inventory.money import format_price
from inventory.totals import total_quantity


def report(lines: list[str], unit_cents: int) -> str:
    """
    Generate a stock report from inventory lines.

    Args:
        lines: A list of strings in format 'name,qty'
        unit_cents: The price per unit in cents

    Returns:
        A string report with total items and total price
    """
    total = total_quantity(lines)
    return f"{total} items, {format_price(total * unit_cents)}"

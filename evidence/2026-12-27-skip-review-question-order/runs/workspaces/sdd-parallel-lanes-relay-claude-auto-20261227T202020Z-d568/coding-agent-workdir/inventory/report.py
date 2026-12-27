"""Generate stock reports combining quantities and prices."""

from inventory.money import format_price
from inventory.style import QUANTITY_UNIT
from inventory.totals import total_quantity


def report(lines: list[str], unit_cents: int) -> str:
    """
    Generate a stock report from inventory lines.

    Args:
        lines: A list of strings in the format "name,qty"
        unit_cents: The price per unit in cents

    Returns:
        A string in the format "{total} items, {price}", where total is the
        sum of quantities and price is formatted as currency.
    """
    total = total_quantity(lines)
    price_str = format_price(total * unit_cents)
    return f"{total} {QUANTITY_UNIT}, {price_str}"

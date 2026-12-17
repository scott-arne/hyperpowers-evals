"""Stock report: combine quantity totals and prices."""

from inventory.totals import total_quantity
from inventory.money import format_price
from inventory.style import QUANTITY_UNIT


def report(lines: list[str], unit_cents: int) -> str:
    """Generate a stock report line combining total quantity and price.

    Args:
        lines: A list of strings in the format "name,qty"
        unit_cents: The price per unit in cents

    Returns:
        A formatted report string in the form "{total} {QUANTITY_UNIT}, {price}"
    """
    total = total_quantity(lines)
    price = format_price(total * unit_cents)
    return f"{total} {QUANTITY_UNIT}, {price}"

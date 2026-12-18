"""Stock report: combine quantity total and formatted price."""

from inventory.money import format_price
from inventory.style import QUANTITY_UNIT
from inventory.totals import total_quantity


def report(lines: list[str], unit_cents: int) -> str:
    """
    Generate a stock report combining quantity total and formatted price.

    Args:
        lines: A list of strings in the format "name,qty"
        unit_cents: The price per unit in cents

    Returns:
        A string formatted as "{total} items, {formatted_price}"
        where total is the sum of all quantities and formatted_price
        is the total cost (total * unit_cents) formatted by format_price.
    """
    total = total_quantity(lines)
    total_cost = total * unit_cents
    formatted_cost = format_price(total_cost)
    return f"{total} {QUANTITY_UNIT}, {formatted_cost}"

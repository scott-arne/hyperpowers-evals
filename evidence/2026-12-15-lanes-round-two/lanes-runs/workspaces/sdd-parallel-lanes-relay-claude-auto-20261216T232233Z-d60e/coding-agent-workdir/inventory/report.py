"""Stock report generator."""

from inventory.money import format_price
from inventory.totals import total_quantity


def report(lines: list[str], unit_cents: int) -> str:
    """
    Generate a stock report from lines and unit cost.

    Args:
        lines: A list of 'name,qty' strings.
        unit_cents: The cost per unit in cents.

    Returns:
        A string formatted as "{total} items, {formatted_price}".
    """
    total = total_quantity(lines)
    return f"{total} items, {format_price(total * unit_cents)}"

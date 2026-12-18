"""Generate stock reports combining quantity and price."""

from inventory.money import format_price
from inventory.totals import total_quantity


def report(lines: list[str], unit_cents: int) -> str:
    """
    Generate a stock report from inventory lines and unit price.

    Args:
        lines: A list of strings in the format "name,qty"
        unit_cents: The price of a single item in cents

    Returns:
        A string in the format "{total} items, {formatted_price}"
    """
    total = total_quantity(lines)
    total_cost = total * unit_cents
    formatted_price = format_price(total_cost)
    return f"{total} items, {formatted_price}"

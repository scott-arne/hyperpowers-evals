"""Generate stock reports combining total quantity and formatted price."""

from inventory.money import format_price
from inventory.totals import total_quantity


def report(lines: list[str], unit_cents: int) -> str:
    """Generate a stock report combining total quantity and price.

    Args:
        lines: A list of strings in the format 'name,qty'
        unit_cents: The price of a single unit in cents

    Returns:
        A string in the format '<total> items, <formatted_price>'
        where total is the sum of quantities and formatted_price is
        the total cost (total * unit_cents) formatted as currency
    """
    total = total_quantity(lines)
    return f"{total} items, {format_price(total * unit_cents)}"

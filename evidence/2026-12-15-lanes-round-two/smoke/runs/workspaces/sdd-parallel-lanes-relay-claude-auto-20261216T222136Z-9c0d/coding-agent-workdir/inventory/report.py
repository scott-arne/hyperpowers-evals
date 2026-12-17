"""Generate stock reports combining total quantity and price."""

from inventory.money import format_price
from inventory.style import QUANTITY_UNIT
from inventory.totals import total_quantity


def report(lines: list[str], unit_cents: int) -> str:
    """Generate a stock report line.

    Args:
        lines: A list of inventory lines in the format "name,qty".
        unit_cents: The unit price in cents.

    Returns:
        A string formatted as "{total} {QUANTITY_UNIT}, {formatted_price}" where total
        is the sum of quantities and formatted_price is the total cost.
    """
    total = total_quantity(lines)
    total_cost = total * unit_cents
    return f"{total} {QUANTITY_UNIT}, {format_price(total_cost)}"

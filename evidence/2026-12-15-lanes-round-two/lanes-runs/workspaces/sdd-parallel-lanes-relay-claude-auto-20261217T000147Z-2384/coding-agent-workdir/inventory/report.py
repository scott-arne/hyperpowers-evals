"""Stock report generation."""

from inventory.money import format_price
from inventory.totals import total_quantity


def report(lines: list[str], unit_cents: int) -> str:
    """Generate a stock report line.

    Args:
        lines: A list of strings in the format 'name,qty'
        unit_cents: The price per unit in cents

    Returns:
        A string formatted as "<total> items, <formatted_price>"
        where total is the sum of quantities and formatted_price
        is the total price (total * unit_cents) formatted as EUR.

    Raises:
        ValueError: If a line has no quantity or the total price is negative.
    """
    total = total_quantity(lines)
    return f"{total} items, {format_price(total * unit_cents)}"

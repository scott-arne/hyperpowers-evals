from inventory.money import format_price
from inventory.totals import total_quantity


def report(lines: list[str], unit_cents: int) -> str:
    """
    Generate a stock report line showing total items and total price.

    Args:
        lines: A list of comma-separated lines with format 'name,qty'
        unit_cents: The price per unit in cents

    Returns:
        A string formatted as "{total} items, {formatted_price}"
    """
    total = total_quantity(lines)
    return f"{total} items, {format_price(total * unit_cents)}"

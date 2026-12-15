from inventory.money import format_price
from inventory.totals import total_quantity


def report(lines: list[str], unit_cents: int) -> str:
    """
    Generate a stock report with total item count and formatted price.

    Args:
        lines: A list of strings in format 'name,qty'
        unit_cents: Price per unit in cents

    Returns:
        A formatted string with item count and total price
    """
    total = total_quantity(lines)
    total_price_cents = total * unit_cents
    return f"{total} items, {format_price(total_price_cents)}"

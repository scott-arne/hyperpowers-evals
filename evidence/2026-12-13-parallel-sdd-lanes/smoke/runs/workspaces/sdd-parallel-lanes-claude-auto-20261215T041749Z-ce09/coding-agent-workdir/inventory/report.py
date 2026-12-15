from inventory.totals import total_quantity
from inventory.money import format_price
from inventory.style import QUANTITY_UNIT


def report(lines: list[str], unit_cents: int) -> str:
    """Generate a stock report line showing total items and formatted price.

    Args:
        lines: A list of strings in the format 'name,qty'
        unit_cents: The price per item in cents

    Returns:
        A formatted string like "7 items, 10.50 EUR"
    """
    total = total_quantity(lines)
    return f"{total} {QUANTITY_UNIT}, {format_price(total * unit_cents)}"

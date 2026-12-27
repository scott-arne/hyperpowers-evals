from inventory.money import format_price
from inventory.style import QUANTITY_UNIT
from inventory.totals import total_quantity


def report(lines: list[str], unit_cents: int) -> str:
    """Generate a stock report line showing total quantity and total price.

    Args:
        lines: A list of strings in format "name,qty"
        unit_cents: The price per unit in cents

    Returns:
        A formatted string like "7 items, 10.50 EUR"
    """
    total = total_quantity(lines)
    total_price = total * unit_cents
    return f"{total} {QUANTITY_UNIT}, {format_price(total_price)}"

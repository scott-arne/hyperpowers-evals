from inventory.money import format_price
from inventory.totals import total_quantity


def report(lines: list[str], unit_cents: int) -> str:
    """
    Generate a stock report line with total quantity and formatted price.

    Args:
        lines: A list of strings in the format 'name,qty'
        unit_cents: The price per unit in cents

    Returns:
        A formatted string like "7 items, 10.50 EUR"
    """
    total = total_quantity(lines)
    return f"{total} items, {format_price(total * unit_cents)}"

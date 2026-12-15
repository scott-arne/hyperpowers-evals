from inventory.money import format_price
from inventory.totals import total_quantity


def report(lines: list[str], unit_cents: int) -> str:
    """Generate a stock report with total items and formatted price.

    Args:
        lines: A list of strings formatted as 'name,qty'.
        unit_cents: The price per unit in cents.

    Returns:
        A formatted report string with total quantity and total price.
    """
    total = total_quantity(lines)
    return f"{total} items, {format_price(total * unit_cents)}"

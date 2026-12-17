from inventory.totals import total_quantity
from inventory.money import format_price


def report(lines: list[str], unit_cents: int) -> str:
    """Generate a stock report combining total quantity and formatted price.

    Args:
        lines: A list of strings in format 'name,qty'.
        unit_cents: The price per unit in cents.

    Returns:
        A formatted string: f"{total} items, {format_price(total * unit_cents)}"
        where total is the sum of all quantities.
    """
    total = total_quantity(lines)
    return f"{total} items, {format_price(total * unit_cents)}"

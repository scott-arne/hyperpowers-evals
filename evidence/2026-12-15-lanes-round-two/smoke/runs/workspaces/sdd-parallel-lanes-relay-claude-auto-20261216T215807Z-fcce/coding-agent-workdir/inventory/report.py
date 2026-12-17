from inventory.totals import total_quantity
from inventory.money import format_price
from inventory.style import QUANTITY_UNIT


def report(lines: list[str], unit_cents: int) -> str:
    """Generate a stock report combining total quantity and price.

    Args:
        lines: A list of strings, each in the format "name,qty"
        unit_cents: The price per unit in cents

    Returns:
        A string in the format "{total} items, {price}", where total is the
        sum of quantities and price is the formatted total cost.
    """
    total = total_quantity(lines)
    price = format_price(total * unit_cents)
    return f"{total} {QUANTITY_UNIT}, {price}"

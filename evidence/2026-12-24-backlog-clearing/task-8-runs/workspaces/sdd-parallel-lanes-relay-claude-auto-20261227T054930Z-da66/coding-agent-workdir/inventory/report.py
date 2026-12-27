from inventory.money import format_price
from inventory.style import QUANTITY_UNIT
from inventory.totals import total_quantity


def report(lines: list[str], unit_cents: int) -> str:
    """Generate a stock report combining total quantity and formatted price.

    Args:
        lines: A list of strings in format 'name,qty'
        unit_cents: Price per unit in cents

    Returns:
        A string formatted as "{total} items, {formatted_price}" where total is the
        sum of quantities and formatted_price is the total cost formatted by format_price
    """
    total = total_quantity(lines)
    total_cost = total * unit_cents
    return f"{total} {QUANTITY_UNIT}, {format_price(total_cost)}"

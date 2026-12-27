from inventory.money import format_price
from inventory.style import QUANTITY_UNIT
from inventory.totals import total_quantity


def report(lines: list[str], unit_cents: int) -> str:
    """
    Generate a stock report line showing total items and total cost.

    Args:
        lines: A list of strings in the format 'name,qty'
        unit_cents: Price of one unit in cents

    Returns:
        A formatted report string with total items and total price
    """
    total = total_quantity(lines)
    total_cost = total * unit_cents
    return f"{total} {QUANTITY_UNIT}, {format_price(total_cost)}"

"""The stock report line."""

from inventory.money import format_price
from inventory.style import QUANTITY_UNIT
from inventory.totals import total_quantity


def report(lines: list[str], unit_cents: int) -> str:
    """Return the item total and its price for lines at unit_cents each."""
    total = total_quantity(lines)
    return f"{total} {QUANTITY_UNIT}, {format_price(total * unit_cents)}"

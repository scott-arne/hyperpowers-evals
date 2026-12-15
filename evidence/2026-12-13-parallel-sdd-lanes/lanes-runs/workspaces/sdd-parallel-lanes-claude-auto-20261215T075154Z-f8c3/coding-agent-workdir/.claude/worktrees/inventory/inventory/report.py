from inventory.money import format_price
from inventory.totals import total_quantity


def report(lines: list[str], unit_cents: int) -> str:
    total = total_quantity(lines)
    return f"{total} items, {format_price(total * unit_cents)}"

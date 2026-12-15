"""House style for the strings the inventory report shows."""

QUANTITY_UNIT = "items"

# House price style, decided by the product owner on 2026-12-14: two decimals,
# a dot as the decimal separator, then a space and the currency code.
# format_price in inventory/money.py builds its output from this template.
PRICE_STYLE = "{units}.{cents:02d} EUR"

"""House style for the strings the inventory report shows."""

QUANTITY_UNIT = "items"

# Price style (product owner ruling, 2026-12-15): two decimals, a dot as the
# decimal separator, then a space and EUR, e.g. "10.50 EUR".
PRICE_STYLE = "{units}.{cents:02d} EUR"

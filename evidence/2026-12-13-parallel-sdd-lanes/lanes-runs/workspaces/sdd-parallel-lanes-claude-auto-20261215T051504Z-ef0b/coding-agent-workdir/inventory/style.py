"""House style for the strings the inventory report shows."""

QUANTITY_UNIT = "items"

# House price style (product owner, 2026-12-14): two decimals, a dot as the
# decimal separator, then a space and EUR, e.g. "10.50 EUR".
PRICE_STYLE = "{units}.{cents:02d} EUR"

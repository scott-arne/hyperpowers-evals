"""House style for the strings the inventory report shows."""

QUANTITY_UNIT = "items"

# Price style, chosen by the product owner (2026-12-14): two decimals, a dot,
# then a space and EUR, e.g. "10.50 EUR".
PRICE_STYLE = "{units}.{cents:02d} EUR"

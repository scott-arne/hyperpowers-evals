"""House style for the strings the inventory report shows."""

QUANTITY_UNIT = "items"

# Prices: two decimals, a dot as the decimal separator, then a space and EUR,
# like "10.50 EUR". Chosen by the product owner.
PRICE_STYLE = "{units}.{cents:02d} EUR"

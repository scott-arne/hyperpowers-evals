"""House style for the strings the inventory report shows."""

QUANTITY_UNIT = "items"

# The price style was chosen by the product owner: two decimals, a dot, then a
# space and EUR (1050 cents -> "10.50 EUR"). Fields: units and cents.
PRICE_STYLE = "{units}.{cents:02d} EUR"

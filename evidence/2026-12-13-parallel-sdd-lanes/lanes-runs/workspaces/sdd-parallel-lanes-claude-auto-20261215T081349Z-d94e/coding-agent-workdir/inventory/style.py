"""House style for the strings the inventory report shows."""

QUANTITY_UNIT = "items"

# The price style: whole units, a dot, exactly two cent digits, then a space
# and "EUR". 1050 cents -> "10.50 EUR"; 700 cents -> "7.00 EUR"; 7 -> "0.07 EUR".
PRICE_STYLE = "{units}.{cents:02d} EUR"

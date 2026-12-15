"""House style for the strings the inventory report shows."""

QUANTITY_UNIT = "items"

# The price style, chosen by the product owner: whole units, a dot, exactly two
# digits of cents, a space, then "EUR". 1050 cents -> "10.50 EUR",
# 700 cents -> "7.00 EUR", 7 cents -> "0.07 EUR".
PRICE_STYLE = "{units}.{cents:02d} EUR"

"""House style for the strings the inventory report shows."""

QUANTITY_UNIT = "items"

# The price style, chosen by the product owner: whole units, a dot, exactly two
# digits of cents, then a space and the currency code EUR. 1050 cents is
# "10.50 EUR"; 1000 cents is "10.00 EUR"; 7 cents is "0.07 EUR".
PRICE_STYLE = "{units}.{cents:02d} EUR"

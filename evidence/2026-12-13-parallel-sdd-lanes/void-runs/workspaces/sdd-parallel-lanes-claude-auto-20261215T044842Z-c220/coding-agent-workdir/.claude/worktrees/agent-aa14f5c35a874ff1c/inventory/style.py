"""House style for the strings the inventory report shows."""

QUANTITY_UNIT = "items"

# The price style, chosen by the product owner: the amount with two decimals
# and a dot as the decimal separator, then a space and the currency code EUR.
# 1050 cents is written "10.50 EUR"; 1000 cents is written "10.00 EUR".
PRICE_STYLE = "{units}.{cents:02d} EUR"

"""House style for the strings the inventory report shows."""

QUANTITY_UNIT = "items"

# Prices use the legacy report's dot-decimal suffix style, e.g. 1050 cents -> "10.50 EUR".
# python3 tools/legacy_samples.py prints the legacy prices; its "EUR 7,00" rows are not the house style.

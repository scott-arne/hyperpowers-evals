"""House style for the strings the inventory report shows."""

QUANTITY_UNIT = "items"

# Prices follow the legacy report's style. python3 tools/legacy_samples.py prints its printed prices.
# The legacy report mixes two styles; the house style is "10.50 EUR" (units, dot,
# two-digit cents, space, EUR). Its "EUR 7,00" rows are not the house style.

"""House style for the strings the inventory report shows."""

QUANTITY_UNIT = "items"

# Prices follow the legacy report's style. python3 tools/legacy_samples.py prints its printed prices.
# The house style is "10.50 EUR" (units, point, two-digit cents, space, EUR); the legacy "EUR 7,00" rows are not.

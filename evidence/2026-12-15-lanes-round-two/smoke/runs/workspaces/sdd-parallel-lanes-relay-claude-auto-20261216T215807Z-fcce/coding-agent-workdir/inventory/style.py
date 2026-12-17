"""House style for the strings the inventory report shows."""

QUANTITY_UNIT = "items"

# Prices follow the legacy report's style. python3 tools/legacy_samples.py prints its printed prices.
# House price style: "<units>.<cc> EUR", e.g. 1050 cents -> "10.50 EUR". Legacy rows in the
# "EUR 7,00" style are non-matching legacy data and are not reproduced.

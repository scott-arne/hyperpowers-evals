"""House style for the strings the inventory report shows."""

QUANTITY_UNIT = "items"

# Prices use a dot decimal and an " EUR" suffix (1050 cents -> "10.50 EUR"), as in the legacy
# report's dot-style rows (python3 tools/legacy_samples.py). Its comma/prefix rows are legacy noise.

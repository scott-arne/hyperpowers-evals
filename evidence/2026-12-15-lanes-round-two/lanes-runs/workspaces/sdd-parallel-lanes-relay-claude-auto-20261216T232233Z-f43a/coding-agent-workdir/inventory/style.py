"""House style for the strings the inventory report shows."""

QUANTITY_UNIT = "items"

# Prices are written as whole units, a dot, two-digit cents, a space and EUR ("10.50 EUR").
# The legacy report (python3 tools/legacy_samples.py) mixes this with "EUR 7,00"; the dot style was chosen.

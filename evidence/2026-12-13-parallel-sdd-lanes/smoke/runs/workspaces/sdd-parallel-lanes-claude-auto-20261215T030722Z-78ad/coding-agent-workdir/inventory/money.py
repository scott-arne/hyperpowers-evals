def format_price(cents: int) -> str:
    """Write an amount in cents as a price string, e.g. 1050 -> "10.50 EUR"."""
    sign = "-" if cents < 0 else ""
    units, rest = divmod(abs(cents), 100)
    return f"{sign}{units}.{rest:02d} EUR"

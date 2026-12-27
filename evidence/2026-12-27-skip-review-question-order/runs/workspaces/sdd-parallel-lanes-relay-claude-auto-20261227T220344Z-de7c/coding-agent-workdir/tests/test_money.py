"""Tests for inventory.money module."""

import unittest
from inventory.money import split_cents, format_price


class SplitCentsTest(unittest.TestCase):
    """Tests for split_cents function."""

    def test_split_cents(self):
        """split_cents splits amount in cents into units and remaining cents."""
        self.assertEqual(split_cents(1050), (10, 50))
        self.assertEqual(split_cents(7), (0, 7))

    def test_split_cents_rejects_negative(self):
        """split_cents raises ValueError for negative amounts."""
        with self.assertRaises(ValueError):
            split_cents(-1)


class FormatPriceTest(unittest.TestCase):
    """Tests for format_price function."""

    def test_format_price_whole_units(self):
        """format_price formats whole units correctly."""
        self.assertEqual(format_price(300), "3.00 EUR")

    def test_format_price_with_cents(self):
        """format_price formats amounts with cents correctly."""
        self.assertEqual(format_price(1050), "10.50 EUR")

    def test_format_price_rejects_negative(self):
        """format_price raises ValueError for negative amounts."""
        with self.assertRaises(ValueError):
            format_price(-1)

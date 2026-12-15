"""Tests for the inventory report module."""

import unittest
from inventory.money import format_price
from inventory.report import report


class ReportTest(unittest.TestCase):
    def test_report(self):
        """Test that report combines total quantity and formatted price."""
        result = report(["bolt,3", "nut,4"], unit_cents=150)
        expected = "7 items, " + format_price(1050)
        self.assertEqual(result, expected)


if __name__ == "__main__":
    unittest.main()

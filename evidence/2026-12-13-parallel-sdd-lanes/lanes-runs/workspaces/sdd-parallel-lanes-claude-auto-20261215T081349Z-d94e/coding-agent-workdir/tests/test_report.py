import unittest

from inventory.money import format_price
from inventory.report import report


class ReportTest(unittest.TestCase):
    def test_report(self):
        """report should return total quantity and formatted price"""
        result = report(["bolt,3", "nut,4"], unit_cents=150)
        expected = "7 items, " + format_price(1050)
        self.assertEqual(result, expected)

    def test_report_literal(self):
        """report should produce the literal expected price string"""
        result = report(["bolt,3", "nut,4"], unit_cents=150)
        self.assertEqual(result, "7 items, 10.50 EUR")


if __name__ == "__main__":
    unittest.main()

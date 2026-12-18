import unittest

from inventory.report import report
from inventory.money import format_price


class ReportTest(unittest.TestCase):
    def test_report(self):
        """report(["bolt,3", "nut,4"], unit_cents=150) should return "7 items, " + format_price(1050)"""
        result = report(["bolt,3", "nut,4"], unit_cents=150)
        expected = "7 items, " + format_price(1050)
        self.assertEqual(result, expected)


if __name__ == "__main__":
    unittest.main()

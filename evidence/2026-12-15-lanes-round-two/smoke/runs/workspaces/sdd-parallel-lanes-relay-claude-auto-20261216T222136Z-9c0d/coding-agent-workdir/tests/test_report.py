import unittest
from inventory.report import report
from inventory.money import format_price


class ReportTest(unittest.TestCase):
    def test_report(self):
        """report(["bolt,3", "nut,4"], unit_cents=150) equals "7 items, " + format_price(1050)."""
        self.assertEqual(
            report(["bolt,3", "nut,4"], unit_cents=150),
            "7 items, " + format_price(1050)
        )

    def test_report_empty(self):
        self.assertEqual(report([], 150), "0 items, 0.00 EUR")

    def test_report_negative_price(self):
        with self.assertRaises(ValueError):
            report(["bolt,3"], -1)


if __name__ == '__main__':
    unittest.main()

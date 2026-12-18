import unittest

from inventory.report import report
from inventory.money import format_price


class ReportTest(unittest.TestCase):
    def test_report(self):
        result = report(["bolt,3", "nut,4"], unit_cents=150)
        self.assertEqual(result, "7 items, " + format_price(1050))

    def test_report_empty(self):
        self.assertEqual(report([], unit_cents=150), "0 items, 0.00 EUR")

    def test_report_rejects_bad_line(self):
        with self.assertRaises(ValueError):
            report(["bolt,3", "nut"], unit_cents=150)


if __name__ == "__main__":
    unittest.main()

import unittest

from inventory.money import format_price


class FormatPriceTest(unittest.TestCase):
    def test_whole_units(self):
        self.assertEqual(format_price(500), "5.00 EUR")

    def test_amount_with_cents(self):
        self.assertEqual(format_price(1050), "10.50 EUR")

    def test_zero(self):
        self.assertEqual(format_price(0), "0.00 EUR")

    def test_less_than_one_unit(self):
        self.assertEqual(format_price(5), "0.05 EUR")

    def test_negative_less_than_one_unit(self):
        self.assertEqual(format_price(-5), "-0.05 EUR")

    def test_negative_with_cents(self):
        self.assertEqual(format_price(-150), "-1.50 EUR")


if __name__ == "__main__":
    unittest.main()

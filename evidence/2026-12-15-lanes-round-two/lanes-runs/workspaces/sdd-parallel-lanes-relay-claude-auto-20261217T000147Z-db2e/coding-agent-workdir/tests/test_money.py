import unittest

from inventory.money import format_price, split_cents


class SplitCentsTest(unittest.TestCase):
    def test_split_cents(self):
        self.assertEqual(split_cents(1050), (10, 50))
        self.assertEqual(split_cents(7), (0, 7))

    def test_split_cents_rejects_negative(self):
        with self.assertRaises(ValueError):
            split_cents(-1)


class FormatPriceTest(unittest.TestCase):
    def test_format_price_whole_units(self):
        self.assertEqual(format_price(300), "3.00 EUR")

    def test_format_price_with_cents(self):
        self.assertEqual(format_price(1050), "10.50 EUR")
        self.assertEqual(format_price(2599), "25.99 EUR")

    def test_format_price_rejects_negative(self):
        with self.assertRaises(ValueError):
            format_price(-1)

    def test_format_price_sub_10_cents(self):
        self.assertEqual(format_price(7), "0.07 EUR")
        self.assertEqual(format_price(0), "0.00 EUR")


if __name__ == "__main__":
    unittest.main()

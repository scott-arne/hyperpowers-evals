import unittest
from inventory.totals import total_quantity


class TotalQuantityTest(unittest.TestCase):
    def test_total_quantity(self):
        """total_quantity should sum the quantities from parsed lines"""
        result = total_quantity(["bolt,3", "nut,4"])
        self.assertEqual(result, 7)

    def test_total_quantity_empty(self):
        self.assertEqual(total_quantity([]), 0)

    def test_total_quantity_rejects_bad_line(self):
        with self.assertRaises(ValueError):
            total_quantity(["bolt,3", "nut"])


if __name__ == '__main__':
    unittest.main()

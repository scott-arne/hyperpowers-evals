import unittest
from inventory.totals import total_quantity


class TotalQuantityTest(unittest.TestCase):
    def test_total_quantity(self):
        """Test that total_quantity correctly sums quantities from lines."""
        result = total_quantity(["bolt,3", "nut,4"])
        self.assertEqual(result, 7)


if __name__ == '__main__':
    unittest.main()

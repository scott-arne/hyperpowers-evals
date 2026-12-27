import unittest
from inventory.totals import total_quantity


class TotalQuantityTest(unittest.TestCase):
    def test_total_quantity(self):
        """Test that total_quantity sums quantities from parsed lines"""
        result = total_quantity(["bolt,3", "nut,4"])
        self.assertEqual(result, 7)

import unittest
from inventory.parse import parse_line


class ParseLineTest(unittest.TestCase):
    def test_parse_line(self):
        """parse_line("bolt,3") should return ("bolt", 3)"""
        result = parse_line("bolt,3")
        self.assertEqual(result, ("bolt", 3))

    def test_parse_line_rejects_missing_qty(self):
        """parse_line("bolt") should raise ValueError"""
        with self.assertRaises(ValueError):
            parse_line("bolt")


if __name__ == '__main__':
    unittest.main()

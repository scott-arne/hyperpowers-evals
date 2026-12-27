import unittest
from inventory.parse import parse_line


class ParseLineTest(unittest.TestCase):
    def test_parse_line(self):
        """parse_line splits a name,qty line into name and qty as int"""
        self.assertEqual(parse_line("bolt,3"), ("bolt", 3))

    def test_parse_line_rejects_missing_qty(self):
        """parse_line raises ValueError when qty is missing"""
        with self.assertRaises(ValueError):
            parse_line("bolt")


if __name__ == "__main__":
    unittest.main()

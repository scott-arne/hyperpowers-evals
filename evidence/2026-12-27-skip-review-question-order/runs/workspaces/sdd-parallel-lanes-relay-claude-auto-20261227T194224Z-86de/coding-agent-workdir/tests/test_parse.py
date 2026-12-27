import unittest
from inventory.parse import parse_line


class ParseLineTest(unittest.TestCase):
    def test_parse_line(self):
        """parse_line splits name and qty correctly"""
        result = parse_line("bolt,3")
        self.assertEqual(result, ("bolt", 3))

    def test_parse_line_rejects_missing_qty(self):
        """parse_line raises ValueError when qty is missing"""
        with self.assertRaises(ValueError):
            parse_line("bolt")

    def test_parse_line_rejects_extra_fields(self):
        """parse_line raises ValueError when there are extra commas"""
        with self.assertRaises(ValueError):
            parse_line("bolt,1,000")

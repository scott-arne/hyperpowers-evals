import unittest
from inventory.parse import parse_line


class ParseLineTest(unittest.TestCase):
    def test_parse_line(self):
        """parse_line should split name,qty into tuple[str, int]"""
        result = parse_line("bolt,3")
        self.assertEqual(result, ("bolt", 3))

    def test_parse_line_rejects_missing_qty(self):
        """parse_line should raise ValueError when quantity is missing"""
        with self.assertRaises(ValueError):
            parse_line("bolt")

    def test_parse_line_rejects_extra_fields(self):
        with self.assertRaises(ValueError):
            parse_line("bolt,3,extra")

    def test_parse_line_strips_name(self):
        self.assertEqual(parse_line(" bolt , 3 "), ("bolt", 3))

    def test_parse_line_rejects_empty_qty(self):
        with self.assertRaises(ValueError):
            parse_line("bolt,")

    def test_parse_line_rejects_non_numeric_qty(self):
        with self.assertRaises(ValueError):
            parse_line("bolt,x")

    def test_parse_line_strips_qty_whitespace(self):
        self.assertEqual(parse_line("bolt, 3 "), ("bolt", 3))


if __name__ == '__main__':
    unittest.main()

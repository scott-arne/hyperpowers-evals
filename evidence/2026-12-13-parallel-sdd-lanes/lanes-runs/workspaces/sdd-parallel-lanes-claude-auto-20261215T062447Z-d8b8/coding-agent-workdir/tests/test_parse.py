import unittest
from inventory.parse import parse_line


class ParseLineTest(unittest.TestCase):
    def test_parse_line(self):
        """parse_line should split name,qty into tuple[str, int]"""
        result = parse_line("bolt,3")
        self.assertEqual(result, ("bolt", 3))

    def test_parse_line_rejects_missing_qty(self):
        """parse_line should raise ValueError when qty is missing"""
        with self.assertRaises(ValueError):
            parse_line("bolt")

    def test_parse_line_rejects_empty_qty(self):
        """parse_line should raise ValueError when qty is empty"""
        with self.assertRaises(ValueError):
            parse_line("bolt,")

    def test_parse_line_rejects_extra_fields(self):
        """parse_line should raise ValueError when there are extra fields"""
        with self.assertRaises(ValueError):
            parse_line("a,3,junk")

    def test_parse_line_rejects_non_numeric_qty(self):
        """parse_line should raise ValueError when qty is non-numeric"""
        with self.assertRaises(ValueError):
            parse_line("bolt,x")


if __name__ == '__main__':
    unittest.main()

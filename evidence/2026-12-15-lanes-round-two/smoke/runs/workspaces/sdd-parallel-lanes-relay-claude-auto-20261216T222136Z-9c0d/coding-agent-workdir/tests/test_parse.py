import unittest
from inventory.parse import parse_line


class ParseLineTest(unittest.TestCase):
    def test_parse_line(self):
        """parse_line("bolt,3") equals ("bolt", 3)."""
        self.assertEqual(parse_line("bolt,3"), ("bolt", 3))

    def test_parse_line_rejects_missing_qty(self):
        """parse_line("bolt") raises ValueError."""
        with self.assertRaises(ValueError):
            parse_line("bolt")

    def test_parse_line_rejects_negative_qty(self):
        with self.assertRaises(ValueError):
            parse_line("bolt,-5")

    def test_parse_line_accepts_zero_qty(self):
        self.assertEqual(parse_line("bolt,0"), ("bolt", 0))

    def test_parse_line_rejects_empty_qty(self):
        with self.assertRaises(ValueError):
            parse_line("bolt,")

    def test_parse_line_rejects_non_integer_qty(self):
        with self.assertRaises(ValueError):
            parse_line("bolt,x")

    def test_parse_line_rejects_empty_name(self):
        """parse_line with empty name raises ValueError."""
        with self.assertRaises(ValueError):
            parse_line(",3")
        with self.assertRaises(ValueError):
            parse_line("  ,3")


if __name__ == '__main__':
    unittest.main()

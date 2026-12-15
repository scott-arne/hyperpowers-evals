import unittest
from inventory.parse import parse_line


class ParseLineTest(unittest.TestCase):
    def test_parse_line(self):
        """parse_line("bolt,3") equals ("bolt", 3)."""
        result = parse_line("bolt,3")
        self.assertEqual(result, ("bolt", 3))

    def test_parse_line_rejects_missing_qty(self):
        """parse_line("bolt") raises ValueError."""
        with self.assertRaises(ValueError):
            parse_line("bolt")

    def test_parse_line_rejects_negative_qty(self):
        """parse_line("bolt,-3") raises ValueError."""
        with self.assertRaisesRegex(ValueError, "negative"):
            parse_line("bolt,-3")

    def test_parse_line_rejects_non_integer_qty(self):
        """parse_line("bolt,x") raises ValueError."""
        with self.assertRaisesRegex(ValueError, "not an integer"):
            parse_line("bolt,x")


if __name__ == '__main__':
    unittest.main()

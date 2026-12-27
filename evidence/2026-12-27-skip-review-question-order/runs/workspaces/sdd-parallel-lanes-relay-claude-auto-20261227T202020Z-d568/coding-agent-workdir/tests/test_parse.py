import unittest
from inventory.parse import parse_line


class ParseLineTest(unittest.TestCase):
    def test_parse_line(self):
        """Test that parse_line correctly parses a 'name,qty' line."""
        result = parse_line("bolt,3")
        self.assertEqual(result, ("bolt", 3))

    def test_parse_line_rejects_missing_qty(self):
        """Test that parse_line raises ValueError when quantity is missing."""
        with self.assertRaises(ValueError):
            parse_line("bolt")


    def test_parse_line_rejects_extra_fields(self):
        """Test that parse_line raises ValueError for more than two fields."""
        with self.assertRaises(ValueError):
            parse_line("bolt,3,7")

    def test_parse_line_rejects_empty_qty(self):
        """Test that parse_line raises ValueError for an empty quantity."""
        with self.assertRaises(ValueError):
            parse_line("bolt,")

    def test_parse_line_rejects_non_integer_qty(self):
        """Test that parse_line raises ValueError for a non-integer quantity."""
        with self.assertRaises(ValueError):
            parse_line("bolt,x")

    def test_parse_line_rejects_negative_qty(self):
        """Test that parse_line raises ValueError naming a negative quantity."""
        with self.assertRaisesRegex(ValueError, "quantity.*-2"):
            parse_line("bolt,-2")

if __name__ == '__main__':
    unittest.main()

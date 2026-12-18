import unittest
from inventory.parse import parse_line


class ParseLineTest(unittest.TestCase):
    def test_parse_line(self):
        """Test that parse_line correctly parses 'name,qty' format."""
        self.assertEqual(parse_line("bolt,3"), ("bolt", 3))

    def test_parse_line_rejects_missing_qty(self):
        """Test that parse_line raises ValueError when quantity is missing."""
        with self.assertRaises(ValueError):
            parse_line("bolt")


if __name__ == '__main__':
    unittest.main()

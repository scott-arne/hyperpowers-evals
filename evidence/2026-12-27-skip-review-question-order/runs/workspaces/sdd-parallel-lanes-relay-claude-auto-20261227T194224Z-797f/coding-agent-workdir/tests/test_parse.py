import unittest
from inventory.parse import parse_line


class ParseLineTest(unittest.TestCase):
    def test_parse_line(self):
        """parse_line("bolt,3") equals ("bolt", 3)"""
        self.assertEqual(parse_line("bolt,3"), ("bolt", 3))

    def test_parse_line_rejects_missing_qty(self):
        """parse_line("bolt") raises ValueError"""
        with self.assertRaises(ValueError):
            parse_line("bolt")

    def test_parse_line_rejects_extra_fields(self):
        """parse_line("bolt,3,7") raises ValueError"""
        with self.assertRaises(ValueError):
            parse_line("bolt,3,7")


if __name__ == '__main__':
    unittest.main()

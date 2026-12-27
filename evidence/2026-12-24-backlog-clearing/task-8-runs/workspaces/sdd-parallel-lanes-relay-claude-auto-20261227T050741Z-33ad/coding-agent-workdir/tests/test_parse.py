import unittest
from inventory.parse import parse_line


class ParseLineTest(unittest.TestCase):
    def test_parse_line(self):
        self.assertEqual(parse_line("bolt,3"), ("bolt", 3))

    def test_parse_line_rejects_missing_qty(self):
        with self.assertRaises(ValueError):
            parse_line("bolt")

    def test_parse_line_rejects_extra_fields(self):
        with self.assertRaises(ValueError):
            parse_line("bolt,3,9")

    def test_parse_line_rejects_negative_qty(self):
        with self.assertRaises(ValueError):
            parse_line("bolt,-3")

    def test_parse_line_strips_name(self):
        self.assertEqual(parse_line(" bolt , 3 "), ("bolt", 3))


if __name__ == '__main__':
    unittest.main()

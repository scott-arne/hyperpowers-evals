import unittest
from wordtool.lines import count_lines


class CountLinesTest(unittest.TestCase):
    def test_counts_lines(self):
        """count_lines counts non-empty lines."""
        self.assertEqual(count_lines("one\ntwo\nthree"), 3)

    def test_skips_blank_lines(self):
        """count_lines skips lines with only whitespace."""
        self.assertEqual(count_lines("one\n\n  \ntwo\n"), 2)

    def test_empty_text(self):
        """count_lines returns 0 for empty string."""
        self.assertEqual(count_lines(""), 0)

    def test_counts_carriage_return_breaks(self):
        """count_lines treats \\r and \\r\\n as line breaks."""
        self.assertEqual(count_lines("a\rb"), 2)
        self.assertEqual(count_lines("one\r\ntwo\r\n\r\n"), 2)


if __name__ == "__main__":
    unittest.main()

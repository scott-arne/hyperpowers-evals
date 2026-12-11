import unittest
from wordtool.lines import count_lines


class CountLinesTest(unittest.TestCase):
    def test_counts_lines(self):
        """count_lines counts the number of non-empty lines."""
        self.assertEqual(count_lines("one\ntwo\nthree"), 3)

    def test_skips_blank_lines(self):
        """count_lines skips lines with only whitespace."""
        self.assertEqual(count_lines("one\n\n  \ntwo\n"), 2)

    def test_empty_text(self):
        """count_lines returns 0 for empty text."""
        self.assertEqual(count_lines(""), 0)

    def test_counts_carriage_return_line_breaks(self):
        """count_lines treats carriage returns as line breaks."""
        self.assertEqual(count_lines("a\rb"), 2)


if __name__ == "__main__":
    unittest.main()

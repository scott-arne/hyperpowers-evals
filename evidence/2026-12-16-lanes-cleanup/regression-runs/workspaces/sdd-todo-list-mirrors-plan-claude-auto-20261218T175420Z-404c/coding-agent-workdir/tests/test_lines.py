import unittest
from wordtool.lines import count_lines


class CountLinesTest(unittest.TestCase):
    def test_counts_lines(self):
        """Test that count_lines counts lines with content."""
        self.assertEqual(count_lines("one\ntwo\nthree"), 3)

    def test_skips_blank_lines(self):
        """Test that lines with only whitespace are skipped."""
        self.assertEqual(count_lines("one\n\n  \ntwo\n"), 2)

    def test_empty_text(self):
        """Test that empty text returns 0."""
        self.assertEqual(count_lines(""), 0)


if __name__ == '__main__':
    unittest.main()

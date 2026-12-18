import unittest
from wordtool.lines import count_lines


class CountLinesTest(unittest.TestCase):
    def test_counts_lines(self):
        """Test that count_lines counts non-blank lines."""
        self.assertEqual(count_lines("one\ntwo\nthree"), 3)

    def test_skips_blank_lines(self):
        """Test that count_lines skips blank and whitespace-only lines."""
        self.assertEqual(count_lines("one\n\n  \ntwo\n"), 2)

    def test_empty_text(self):
        """Test that count_lines returns 0 for empty text."""
        self.assertEqual(count_lines(""), 0)


if __name__ == "__main__":
    unittest.main()

import unittest
from wordtool.lines import count_lines


class CountLinesTest(unittest.TestCase):
    def test_counts_lines(self):
        """Count non-empty lines."""
        self.assertEqual(count_lines("one\ntwo\nthree"), 3)

    def test_skips_blank_lines(self):
        """Skip lines that are empty or contain only whitespace."""
        self.assertEqual(count_lines("one\n\n  \ntwo\n"), 2)

    def test_empty_text(self):
        """Return 0 for empty string."""
        self.assertEqual(count_lines(""), 0)

    def test_counts_cr_only_line_endings(self):
        """Count lines with CR-only line endings."""
        self.assertEqual(count_lines("a\rb\r"), 2)


if __name__ == "__main__":
    unittest.main()

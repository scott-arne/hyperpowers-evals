import unittest
from wordtool.lines import count_lines


class CountLinesTest(unittest.TestCase):
    def test_counts_lines(self):
        """Test that count_lines counts non-empty lines correctly."""
        self.assertEqual(count_lines("one\ntwo\nthree"), 3)

    def test_skips_blank_lines(self):
        """Test that blank lines are skipped."""
        self.assertEqual(count_lines("one\n\n  \ntwo\n"), 2)

    def test_empty_text(self):
        """Test that count_lines returns 0 for empty text."""
        self.assertEqual(count_lines(""), 0)

    def test_lone_cr_and_crlf_are_line_breaks(self):
        """Test that lone CR and CRLF both break lines."""
        self.assertEqual(count_lines("a\rb"), 2)
        self.assertEqual(count_lines("a\r\nb\r\n"), 2)


if __name__ == "__main__":
    unittest.main()

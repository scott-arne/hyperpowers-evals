import unittest
from wordtool.lines import count_lines


class CountLinesTest(unittest.TestCase):
    def test_counts_lines(self):
        """count_lines should count the number of lines with content."""
        result = count_lines("one\ntwo\nthree")
        self.assertEqual(result, 3)

    def test_skips_blank_lines(self):
        """count_lines should skip lines that are blank or whitespace only."""
        result = count_lines("one\n\n  \ntwo\n")
        self.assertEqual(result, 2)

    def test_empty_text(self):
        """count_lines should return 0 for empty text."""
        result = count_lines("")
        self.assertEqual(result, 0)

    def test_carriage_return_line_endings(self):
        """count_lines should handle carriage return (\\r) line endings."""
        result = count_lines("a\rb\r")
        self.assertEqual(result, 2)

    def test_mixed_line_endings(self):
        """count_lines should handle mixed line endings (\\r\\n and \\r)."""
        result = count_lines("a\r\nb\r\n\r\n")
        self.assertEqual(result, 2)


if __name__ == "__main__":
    unittest.main()

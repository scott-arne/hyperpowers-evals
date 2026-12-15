import unittest
from wordtool.report import format_report
from wordtool.lines import count_lines


class FormatReportTest(unittest.TestCase):
    def test_formats_counts(self):
        """Test that format_report correctly formats word and line counts."""
        result = format_report(4, 2)
        self.assertEqual(result, "4 words, 2 lines")

    def test_formats_zero(self):
        """Test that format_report correctly formats zero counts."""
        result = format_report(0, 0)
        self.assertEqual(result, "0 words, 0 lines")

    def test_formats_a_counted_line_total(self):
        """Test that format_report works with actual count_lines output."""
        result = format_report(3, count_lines("one\ntwo\n\nthree"))
        self.assertEqual(result, "3 words, 3 lines")


if __name__ == '__main__':
    unittest.main()

import unittest
from wordtool.report import format_report
from wordtool.lines import count_lines


class FormatReportTest(unittest.TestCase):
    def test_formats_counts(self):
        """Test format_report with concrete word and line counts."""
        self.assertEqual(format_report(4, 2), "4 words, 2 lines")

    def test_formats_zero(self):
        """Test format_report with zero counts."""
        self.assertEqual(format_report(0, 0), "0 words, 0 lines")

    def test_formats_a_counted_line_total(self):
        """Test format_report with actual count_lines output."""
        self.assertEqual(
            format_report(3, count_lines("one\ntwo\n\nthree")),
            "3 words, 3 lines"
        )


if __name__ == "__main__":
    unittest.main()

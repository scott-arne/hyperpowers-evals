import unittest

from wordtool.lines import count_lines


class CountLinesTest(unittest.TestCase):
    def test_counts_lines(self):
        self.assertEqual(count_lines("one\ntwo\nthree"), 3)

    def test_skips_blank_lines(self):
        self.assertEqual(count_lines("one\n\n  \ntwo\n"), 2)

    def test_empty_text(self):
        self.assertEqual(count_lines(""), 0)

    def test_form_feed_is_not_a_line_break(self):
        self.assertEqual(count_lines("a\x0cb\n"), 1)

    def test_whitespace_only_text(self):
        self.assertEqual(count_lines("   \n\t\n"), 0)

    def test_crlf_line_endings(self):
        self.assertEqual(count_lines("one\r\ntwo\r\n\r\n"), 2)


if __name__ == "__main__":
    unittest.main()

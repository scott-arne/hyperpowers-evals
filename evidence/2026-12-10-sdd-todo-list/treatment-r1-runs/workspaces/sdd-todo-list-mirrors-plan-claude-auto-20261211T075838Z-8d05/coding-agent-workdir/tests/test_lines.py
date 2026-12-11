import unittest
from wordtool.lines import count_lines


class CountLinesTest(unittest.TestCase):
    def test_counts_lines(self):
        self.assertEqual(count_lines("one\ntwo\nthree"), 3)

    def test_skips_blank_lines(self):
        self.assertEqual(count_lines("one\n\n  \ntwo\n"), 2)

    def test_empty_text(self):
        self.assertEqual(count_lines(""), 0)

    def test_counts_lone_carriage_returns(self):
        self.assertEqual(count_lines("a\rb\r"), 2)

    def test_counts_crlf_lines(self):
        self.assertEqual(count_lines("one\r\ntwo\r\n"), 2)


if __name__ == "__main__":
    unittest.main()
